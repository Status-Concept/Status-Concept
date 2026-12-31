import { categories, products } from './sample'
import { isIllustration } from '../../data/illustratedPhotos'
import { homeShowroomPhotos, showroomPhotos } from '../../data/showroomPhotos'

const photo = (id, name, src, more) => ({ id, name, src, made: isIllustration(src), ...more })
const at = (name, id, children, photos) => ({ id, name, children, photos })
const category = (key, name, file) => photo('cat-' + key, name, `/photography/category-${file}-1440.webp`)

const collections = key => [...new Set(products.filter(product => product.category === key).map(product => product.collection))].sort((a, b) => a.localeCompare(b, 'pt'))
const pieceFolder = product => at(product.name, 'p-' + product.id, null, [
  ...product.pictures.map((src, index) => photo(`${product.id}-${index}`, index ? `Fotografia ${index + 1}` : 'Capa', src)),
  ...(product.scene ? [photo(product.id + '-scene', 'Ambiente', product.scene, { made: true })] : []),
])

/** The site as folders: each one opens more folders, or the photographs that are in that place. */
export const siteTree = slides => [
  at('Página inicial', 'home', [
    at('Carrossel', 'home-slides', null, slides.map(slide => photo(slide.id, slide.title, slide.src, { srcSet: slide.srcSet, wide: true }))),
    at('Categorias', 'home-categories', null, [
      category('lounge', 'Salas de exterior', 'lounge-v1'), category('dining', 'Refeições', 'dining-v1'), category('tables', 'Mesas de centro', 'coffee-tables-v1'),
      category('sun', 'Espreguiçadeiras', 'sunloungers-v2'), category('kitchens', 'Cozinhas', 'kitchens-v1'),
    ]),
    at('Filme', 'home-film', null, [photo('film', 'Oxford, imagem de espera', '/videos/oxford-collection-hero-20261105-poster.webp', { wide: true })]),
    at('Showrooms', 'home-showrooms', null, [photo('home-quinta', 'Quinta do Lago', homeShowroomPhotos['quinta-do-lago'].src), photo('home-almancil', 'Almancil', homeShowroomPhotos.almancil.src)]),
  ]),
  at('Produtos', 'products', categories.map(([key, name]) => at(name, 'k-' + key, collections(key).map(collection => {
    const pieces = products.filter(product => product.category === key && product.collection === collection)
    return pieces.length === 1 ? { ...pieceFolder(pieces[0]), name: pieces[0].name } : at(collection, `f-${key}-${collection}`, pieces.map(pieceFolder))
  })))),
  at('Tecidos e materiais', 'materials', [
    at('Tecidos', 'fabrics', null, [['Lead Chiné', 'lead-chine-3756'], ['Savane Whisper', 'savane-whisper-j349'], ['Sooty', 'sooty-3758'], ['Nature Grey', 'nature-grey-10040']].map(([name, file]) => photo('m-' + file, name, `/materials/sunbrella/${file}.webp`))),
    at('Cordas', 'ropes', null, [['Biscuit', 'biscuit-rope-sample'], ['Azul-acinzentado', 'blue-grey-rope-sample'], ['Castanho', 'brown-rope-sample'], ['Carbon', 'carbon-rope-sample'], ['Verde-azeitona', 'olive-green-rope-sample']].map(([name, file]) => photo('m-' + file, name, `/materials/rope/${file}.webp`))),
    at('Tampos', 'tops', null, ['P1', 'P2', 'P3'].map(name => photo('m-' + name, name, `/materials/table/${name}.webp`))),
  ]),
  at('Showrooms', 'showrooms', Object.entries(showroomPhotos).map(([key, list]) => at(key === 'almancil' ? 'Almancil' : 'Quinta do Lago', 's-' + key, null, [list].flat().map((item, index) => photo(`s-${key}-${index}`, `Fotografia ${index + 1}`, item.src))))),
]

export const countPhotos = folder => (folder.photos?.length || 0) + (folder.children || []).reduce((sum, child) => sum + countPhotos(child), 0)
export function trail(folders, id, before = []) {
  for (const folder of folders) {
    const here = [...before, folder]
    if (folder.id === id) return here
    const found = folder.children && trail(folder.children, id, here)
    if (found) return found
  }
  return null
}
