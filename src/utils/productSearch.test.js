import { describe, expect, it } from 'vitest'
import { asksForDiningSets, findProductCollectionMatch, findResults, normalizeSearchText, popularSearches, searchProducts } from './productSearch'
import { collectionCovers } from '../data/collectionCovers'
import { inspirationSets } from '../data/inspirationSets'
import { publicSearchProducts } from '../data/productCatalog'
import { filterLabelsPt } from '../data/filterLabelsPt'
import { getProductFacets, PRODUCT_CATEGORIES } from '../data/productTaxonomy'
import { collectionPieces, refineProductResults } from './productList'
import { pagesFor } from './searchPages'
import { searchText } from './searchText'

const products = [
  {
    id: 'alu-smart',
    name: 'ALU-SMART',
    category: 'shade',
    collectionName: 'Aluminium Centre Pole Parasols',
    specs: [{ label: 'Frame', value: 'Anodised aluminium' }],
  },
  {
    id: 'sicily-sofa',
    name: 'Sicily Modular Sofa',
    category: 'lounge',
    collectionName: 'Sicily',
    desc: 'A modular lounge system.',
  },
  {
    id: 'teak-kitchen',
    name: 'Carbon Line Kitchen',
    category: 'kitchen',
    materials: ['Natural teak', 'Ceramic top'],
    specs: { sku: 'DRAK-TEAK-01' },
  },
  {
    id: 'bermuda-divano',
    name: 'BERMUDA (Divano)',
    category: 'lounge',
    collection: 'bermuda',
    collectionName: 'BERMUDA',
    img: '/bermuda.webp',
  },
]

describe('product search', () => {
  it('normalizes accents and punctuation', () => {
    expect(normalizeSearchText('Chapéus de Sol & Alumínio')).toBe('chapeus de sol and aluminio')
  })

  it('supports Portuguese synonyms against English catalogue data', () => {
    expect(searchProducts(products, 'sofá')[0]?.id).toBe('sicily-sofa')
    expect(searchProducts(products, 'cozinha teca')[0]?.id).toBe('teak-kitchen')
  })

  it('searches deep specification values and SKUs', () => {
    expect(searchProducts(products, 'DRAK-TEAK-01')[0]?.id).toBe('teak-kitchen')
    expect(searchProducts(products, 'anodised')[0]?.id).toBe('alu-smart')
  })

  it('ranks an exact product name ahead of contextual matches', () => {
    const results = searchProducts([
      ...products,
      { id: 'secondary', name: 'Outdoor Chair', desc: 'Works with the Sicily Modular Sofa' },
    ], 'Sicily Modular Sofa')
    expect(results[0]?.id).toBe('sicily-sofa')
  })

  it('resolves exact collection queries to the collection page and split-item count', () => {
    // One set and two modules more: the collection page shows the set as its three modules.
    expect(findProductCollectionMatch(publicSearchProducts, 'sicily')).toMatchObject({
      key: 'sicily',
      name: 'Sicily',
      count: 4,
      path: '/products?cat=lounge&collection=sicily',
    })
    expect(findProductCollectionMatch(publicSearchProducts, 'sicily collection')?.key).toBe('sicily')
    // A single piece is not a collection.
    expect(findProductCollectionMatch(products, 'bermuda')).toBeNull()
  })

  it('shows the whole collection in the suggestion, as on the results page', () => {
    for (const key of ['bali', 'berlin', 'luanda', 'antigua', 'oxford', 'sicily'])
      expect(findProductCollectionMatch(publicSearchProducts, key)?.image, key).toBe(collectionCovers.get(key))
  })

  it('returns no results for an empty or unrelated query', () => {
    expect(searchProducts(products, '')).toEqual([])
    expect(searchProducts(products, 'volcanic glass sculpture')).toEqual([])
  })
})


describe('search on the published catalogue', () => {
  const ids = (query) => searchProducts(publicSearchProducts, query).map((product) => product.id)

  it.each([['puff', 'ottoman'], ['pouf', 'ottoman'], ['banco', 'stool'], ['sofá cinza', 'grey sofa'],
    ['manla', 'manila'], ['berlim', 'berlin'], ['loanda', 'luanda']])('finds the same products for "%s" and "%s"', (typed, meant) => {
    expect(ids(typed).length).toBeGreaterThan(0)
    expect(ids(typed)).toEqual(ids(meant))
  })

  it.each([['guarda-sol', 'parasol'], ['guarda sol', 'parasol'], ['guarda-sóis', 'parasol'], ['chapéu de sol', 'parasol'], ['sombrinha', 'parasol'],
    ['churrasqueira', 'barbecue'], ['churrasqueiras', 'barbecue'], ['cama de dia', 'daybed'], ['banco de bar', 'bar stool']])('finds the same products for the Portuguese "%s" and "%s"', (typed, meant) => {
    expect(ids(typed).length).toBeGreaterThan(0)
    expect([...ids(typed)].sort()).toEqual([...ids(meant)].sort())
  })

  it('keeps an exact name of several words first', () => {
    expect(searchProducts(publicSearchProducts, 'day bed')[0].name).toMatch(/daybed/i)
    expect(ids('sicily')[0]).toContain('sicily')
  })

  // The words of the menus, of the site and of whoever visits it, with the fewest products each must find.
  it.each([
    ['rope', 4], ['corda', 4], ['cordas', 4], ['Dining sets', 12], ['dining set', 12], ['conjunto de jantar', 12],
    ['outdoor furniture', 60], ['mobiliário', 60], ['mobiliário de exterior', 60], ['refeições', 15],
    ['soluções de sombra', 5], ['Shade solutions', 5], ['pergola', 5], ['toldo', 5],
    ['cadeiras altas', 2], ['stool', 2], ['coffee table', 1], ['mesas de centro', 1], ['mesas de apoio', 2],
    ['sunbed', 10], ['Sun loungers & Day Beds', 13], ['Sun loungers & daybeds', 13], ['Espreguiçadeiras e daybeds', 13], ['Espreguiçadeiras e camas de exterior', 13], ['chaise longue', 1], ['mesa redonda', 2], ['round table', 2],
    ['tecido', 20], ['estofado', 20], ['cozinhas exteriores', 50], ['frigoríficos', 13], ['lava-loiças', 4], ['ABA09.0002', 1], ['PW1', 1],
  ])('finds products for "%s"', (query, least) => {
    expect(ids(query).length).toBeGreaterThanOrEqual(least)
  })

  it('finds the same products in both languages for the searches it offers', () => {
    popularSearches.en.forEach((query, index) => {
      expect(ids(query).length).toBeGreaterThan(0)
      expect([...ids(popularSearches.pt[index])].sort()).toEqual([...ids(query)].sort())
    })
  })

  it('does not find a word inside another word', () => {
    // "round" is in "around" and "cadeira" in "espreguiçadeira".
    expect(searchProducts(publicSearchProducts, 'round table').some(({ category }) => category === 'shade')).toBe(false)
    expect(ids('cadeira')).not.toContain('bali')
  })

  it('brings a parasol for "round" only when its sheet says so, and none for the tables of its advert', () => {
    const parasols = query => ids(query).filter(id => id.startsWith('glatz-'))
    // A canopy with a diameter is round. The Sunwing Casa has it in its text.
    expect(parasols('round').sort()).toEqual(parasols('chapéu de sol redondo').sort())
    expect(parasols('round')).toEqual(expect.arrayContaining(['glatz-sunwing-casa', 'glatz-alu-twist']))
    expect(parasols('round').length).toBeLessThan(parasols('parasol').length)
    expect(parasols('laid tables')).toEqual([])
  })

  it.each(['wicker', 'xyzxyz', 'sofa xyzxyz', 'tekk'])('finds nothing for "%s"', (query) => {
    expect(ids(query)).toEqual([])
  })
})

describe('the same search in both languages', () => {
  const ids = query => searchProducts(publicSearchProducts, query).map(({ id }) => id).sort()

  // Whoever writes either word looks for the same thing.
  it.each([
    ['wood', 'madeira'], ['grill', 'grelhador'], ['grills', 'grelhadores'], ['barbecue', 'churrasqueira'], ['chaise longue', 'chaise long'], ['sun bed', 'espreguiçadeira'],
    ['bar stool', 'banco alto'], ['sicily', 'Sicília'], ['lisbon', 'lisboa'], ['athens', 'atenas'], ['cushion', 'almofada'], ['2 seater', '2 lugares'], ['two-seater', 'dois lugares'],
    ['3 seater', '3 lugares'], ['three-seater sofa', 'sofá de três lugares'], ['storage', 'arrumação'], ['worktops', 'bancadas'], ['accessories', 'Complementos'],
    ['side mast', 'Mastro lateral'], ['giant', 'Gigantes'], ['centre pole', 'mastro central'], ['stainless steel', 'Aço inoxidável'], ['black stainless steel', 'aço inoxidável preto'],
    ['sun lounger', 'espreguiçadeira'], ['double sun lounger', 'espreguiçadeira dupla'], ['fridge', 'frigorífico'], ['sink', 'lava-loiça'], ['wine cabinet', 'armário de vinhos'],
    ['drawers', 'gavetas'], ['burner', 'queimador'], ['island', 'ilha'], ['waste bin', 'caixote do lixo'], ['coffee bar', 'bar de café'], ['corner', 'canto'],
    ['beige', 'bege'], ['garden furniture', 'móveis de jardim'], ['pool', 'piscina'], ['dining', 'refeições'], ['side table', 'mesa de apoio'], ['footstool', 'repousa-pés'], ['heater', 'aquecedor'], ['sofa for 3', 'sofá para três'],
  ])('"%s" and "%s"', (en, pt) => {
    expect(ids(en).length).toBeGreaterThan(0)
    expect(ids(pt)).toEqual(ids(en))
  })

  it('finds something for every name of a filter', () => {
    const labels = Object.fromEntries(PRODUCT_CATEGORIES.flatMap(({ types, materials }) => [...types, ...materials]).map(({ value, label }) => [value, label]))
    const found = Object.entries(filterLabelsPt).map(([key, label]) => [label, ids(label), labels[key] && ids(labels[key])])
    expect(found.filter(([, pt]) => !pt.length).map(([label]) => label)).toEqual([])
    expect(found.filter(([, pt, en]) => en && String(en) !== String(pt)).map(([label]) => label)).toEqual([])
  })

  it('finds a number of seats only where the piece says it', () => {
    const text = product => normalizeSearchText([product.name, product.ptName, product.copy, product.tagline, product.captions].flat(3).join(' '))
    for (const [query, words] of [['2 lugares', /\b(two seat|2 seat|dois lugares)/], ['3 lugares', /\b(three seat|3 seat|tres lugares)/]])
      expect(ids(query)).toEqual(publicSearchProducts.filter(product => words.test(text(product))).map(({ id }) => id).sort())
    for (const query of ['mesa 8 lugares', 'mesa para 8', 'table for 8', 'mesa de 10 lugares', 'mesa 226 cm']) {
      expect(ids(query), query).toEqual(['local-product-2c87b088d9e8'])
    }
    expect(ids('mesa para 12')).toEqual([])
    expect(ids('mesa 6')).toEqual(['laguna-dining-table', 'local-product-2c87b088d9e8'])
  })

  it('keeps parasols out of the upholstered pieces, and cabinets out of the covers', () => {
    const category = query => new Set(searchProducts(publicSearchProducts, query).map(product => product.category))
    for (const query of ['upholstered', 'estofado', 'estofados']) expect(category(query).has('shade'), query).toBe(false)
    expect(category('tecido').has('shade')).toBe(true)
    for (const query of ['cover', 'capa', 'capas']) expect(ids(query), query).toEqual([])
  })

  it('finds the fabric of every page that shows it', () => {
    expect(ids('sunbrella')).toEqual(publicSearchProducts.filter(({ fabricMaker, copy, desc, tagline }) => fabricMaker || /sunbrella/i.test([copy, desc, tagline].join())).map(({ id }) => id).sort())
    expect(ids('sunbrella')).toEqual(expect.arrayContaining(['santorini-lounge', 'berlin-modular-sofa', 'gibraltar', 'antigua-xl-lounge', 'sicily-modular-set']))
  })
})

describe('what a search does not say', () => {
  const found = query => searchProducts(publicSearchProducts, query)

  // Words of the old adverts, and of the codes that keep the catalogue in order. No page shows them.
  it.each(['sleek', 'entertaining', 'nero', 'luxurious', 'draco', 'local', 'product', 'products', 'curated', 'artie', 'popular', 'preço', 'price'])('finds nothing for "%s"', query => {
    expect(found(query)).toEqual([])
  })

  it('keeps the old adverts out of what visitors receive', () => {
    expect(publicSearchProducts.filter(product => 'description' in product)).toEqual([])
  })

  it('does not take the start of a word in a long text for a short word', () => {
    expect(found('capa').filter(({ category }) => category === 'kitchen').map(({ id }) => id)).toEqual(found('cover').filter(({ category }) => category === 'kitchen').map(({ id }) => id))
    expect(found('capa').some(({ specs, copy, desc }) => /capacit/i.test(JSON.stringify([specs, copy, desc])) )).toBe(false)
  })

  it('asks for nothing with a space or a sign alone', () => {
    expect(['', ' ', '!', ' ?! ', '-', null].map(searchText)).toEqual(['', '', '', '', '', ''])
    expect([' sofá ', '8', 'диван'].map(searchText)).toEqual(['sofá', '8', 'диван'])
    expect(found('диван')).toEqual([])
  })
})

it('promises the number of pieces that the page of a collection opens with', () => {
  const names = [...new Set(publicSearchProducts.map(product => product.collectionName || product.collection))]
  const matches = names.map(name => findProductCollectionMatch(publicSearchProducts, name)).filter(Boolean)
  expect(matches.length).toBeGreaterThan(10)
  for (const { name, path, count } of matches) {
    const params = new URLSearchParams(path.split('?')[1])
    const key = params.get('collection')
    const listed = !key ? findResults(publicSearchProducts, params.get('q')).found
      : params.get('cat') === 'kitchen' ? refineProductResults(publicSearchProducts, { category: 'kitchen', collection: key })
        : collectionPieces(publicSearchProducts, key, params.get('cat'))
    expect(listed.length, name).toBe(count)
  }
  expect(matches.find(({ name }) => name === 'Teak Carbon Line')).toMatchObject({ path: '/products?cat=kitchen&collection=carbon-line-teak' })
  expect(matches.find(({ name }) => name === 'Celia')).toMatchObject({ path: '/products?cat=lounge&collection=celia' })
  expect(findResults(publicSearchProducts, 'sicily').found).toHaveLength(findProductCollectionMatch(publicSearchProducts, 'sicily').count)
  expect(getProductFacets(publicSearchProducts.find(({ name }) => name === 'Celia Living Armchair')).category).toBe('lounge')
})

it('finds a kitchen by its count, in figures or in words', () => {
  const ids = query => findResults(publicSearchProducts, query).found.map(({ id }) => id).sort()
  for (const [figure, words] of [['3 drawer', 'three-drawer'], ['3 gavetas', 'três gavetas'], ['4 burner', 'four burner'], ['6 queimadores', 'seis queimadores'], ['2 door', 'double door']]) {
    expect(ids(figure).length, figure).toBeGreaterThan(1)
    expect(ids(words), words).toEqual(ids(figure))
  }
  expect(ids('4 burner')).not.toEqual(ids('6 burner'))
})

it('finds the same pieces for the words of the texts in both languages', () => {
  const found = query => findResults(publicSearchProducts, query).found.map(product => product.id).sort()
  for (const [en, pt] of [['glass', 'vidro'], ['stone', 'pedra'], ['crank', 'manivela'], ['canopy', 'cobertura'], ['mast', 'mastro'], ['sink', 'lava-loiça'], ['armrest', 'braço'],
    ['wall', 'parede'], ['lighting', 'iluminação'], ['reclining', 'reclinável'], ['curved', 'curva'], ['square', 'quadrado'], ['tilt', 'inclinação'], ['wood', 'madeira']]) {
    expect(found(pt), pt).toEqual(found(en))
    expect(found(pt).length, pt).toBeGreaterThan(0)
  }
})

it('leads every set of Inspiration to its pieces and to that page, by its name in either language', () => {
  const names = query => findResults(publicSearchProducts, query).found.map(product => product.name)
  for (const [query, piece] of [['laguna set', 'Laguna Dining Table'], ['conjunto bern', 'Bern Dining Armchair'], ['Lisbon dining set', 'Lisbon Dining Table'], ['conjunto lisboa', 'Lisbon Dining Table'],
    ['zanzibar set', 'Zanzibar Dining Armchair'], ['orlando set', 'Orlando Dining Armchair'], ['conjunto reno', 'Reno Dining Chair'], ['conjunto refeições', 'Laguna Dining Table']]) {
    expect(asksForDiningSets(query), query).toBe(true)
    expect(names(query), query).toContain(piece)
  }
  for (const { name, ptName, pieces } of inspirationSets) for (const title of [name, ptName, ptName.replaceAll(' e ', ' & ')]) {
    expect(asksForDiningSets(title), title).toBe(true)
    expect(asksForDiningSets('set ' + title), title).toBe(true)
    // The whole title finds the pieces of that set.
    const ids = findResults(publicSearchProducts, title).found.map(product => product.id)
    if (pieces.length) expect(ids.toSorted(), title).toEqual(pieces.map(({ id }) => id).toSorted())
  }
  for (const query of ['sofa set', 'lounge set', 'conjunto', 'laguna', 'teak set', 'Laguna Dining Table', 'Reno Dining Chair', 'mesa de jantar', '']) expect(asksForDiningSets(query), query).toBe(false)
})

it('takes a size with and without the space, wherever it is in the text', () => {
  const names = query => findResults(publicSearchProducts, query).found.map(product => product.name)
  for (const size of ['120', '350', '400']) {
    expect(names(size + ' cm'), size).toEqual(names(size + 'cm'))
    expect(names(size + ' cm').length, size).toBeGreaterThan(0)
  }
  const product = { id: 'x', name: 'X', specs: ['300 x 350 cm', '2 x 45 x 70 cm'] }
  for (const size of ['300cm', '300 cm', '350 cm', '45 cm', '70cm', '300 x 350 cm', '300 x 350']) expect(searchProducts([product], size), size).toEqual([product])
  expect(searchProducts([product], '30 cm')).toEqual([])
  expect(searchProducts([{ id: 'y', name: 'Y', copy: 'In 166, 226 or 284 cm, 75.5 cm high.' }], '226 cm')).toHaveLength(1)
  for (const [query, piece] of [['226 cm', 'Lisbon Dining Table'], ['mesa 166 cm', 'Lisbon Dining Table'], ['80 cm kamado', 'Teak Carbon Line Cabinet Table with Kamado Egg'], ['94,7 cm kamado', 'Teak Carbon Line Cabinet Table with Kamado Egg'],
    ['300 × 300 cm', 'SOMBRANO® S+'], ['400 x 300 cm', 'CASTELLO® Pro'], ['300 cm sombrano', 'SOMBRANO® S+']]) expect(names(query), query).toContain(piece)
  expect(names('300 × 300 cm')).toEqual(names('300x300cm'))
  expect(names('300 x 400 cm')).toEqual(names('400 x 300 cm'))
  expect(names('300 cm x 300 cm')).toEqual(names('300x300cm'))
})

it('knows other words for the fire table, the side-mast parasol, the armchairs and what reclines', () => {
  const names = query => findResults(publicSearchProducts, query).found.map(product => product.name)
  for (const query of ['fire pit', 'fire table', 'mesa de fogo', 'fogo']) expect(names(query), query).toEqual(['Bari Firepit Coffee Table'])
  expect(names('cantilever')).toEqual(names('side mast'))
  expect(names('cantilever parasol').length).toBeGreaterThan(0)
  expect(names('recliner')).toEqual(expect.arrayContaining(names('reclining')))
  expect(new Set(names('cadeirões'))).toEqual(new Set(names('poltrona')))
})

it('reads the text of the page when nothing else answers', () => {
  const ids = query => searchProducts(publicSearchProducts, query).map(product => product.id)
  expect(ids('rede')).toEqual(['conrad'])
  expect(ids('botões')).toEqual(['dunbar-lounge'])
  for (const query of ['high back', 'encosto alto']) expect(ids(query), query).toEqual(expect.arrayContaining(['seville', 'bern-dining-armchair']))
})

it('tells a lamp from a light colour, and a sink from the Cuba table', () => {
  const ids = query => searchProducts(publicSearchProducts, query).map(product => product.id)
  for (const query of ['light', 'lighting', 'iluminação', 'luz']) {
    expect(ids(query).length, query).toBeGreaterThan(3)
    expect(ids(query).filter(id => !id.startsWith('glatz-')), query).toEqual([])
  }
  expect(ids('light grey')).toEqual(expect.arrayContaining(['tokyo-coffee-table', 'conrad-side-table']))
  expect(ids('sink')).not.toContain('cuba-side-table')
  expect(ids('cuba')[0]).toBe('cuba-side-table')
})

it('puts a whole word before the start of one', () => {
  const names = query => findResults(publicSearchProducts, query).found.map(product => product.name)
  for (const query of ['bar table', 'bar tables', 'mesas altas', 'mesa de bar', 'mesa alta', 'high table']) expect(names(query), query).toEqual(['Reno Bar Table', 'Bora Bora Slim Bar Table & Chairs'])
  expect(names('bar').indexOf('Bari Firepit Coffee Table')).toBeGreaterThan(names('bar').indexOf('Reno Bar Chair'))
  expect(names('bari')[0]).toBe('Bari Firepit Coffee Table')
})

it.each([['mesa 284 × 98 cm', 284], ['table 90 x 166 cm', 166], ['lisbon 284', 284], ['mesa 226 cm 90 cm', 226], ['mesa para 6 166 cm', 166]])('opens the exact table size for %s', (query, length) => {
  expect(findResults(publicSearchProducts, query).found.map(p => p.diningSize?.length)).toEqual([length])
})

it.each(['mesa para 6 284 cm', 'mesa 166 cm 10 lugares', 'table 284x90 cm', 'mesa 166 cm 98 cm'])('rejects mismatched table dimensions: %s', query => {
  expect(searchProducts(publicSearchProducts, query)).toEqual([])
})

it('finds a piece by the number of seats the showroom wrote for it', () => {
  const products = publicSearchProducts.map(product => product.id === 'laguna-dining-table' ? { ...product, seats: 6 } : product)
  for (const query of ['table for 6', 'mesa para 6', '6 seater dining table', 'mesa de seis lugares']) expect(searchProducts(products, query).map(({ id }) => id).sort(), query).toEqual(['laguna-dining-table', 'local-product-2c87b088d9e8'])
  expect(searchProducts(products, 'table for 8').map(p => p.name)).toEqual(['Lisbon Dining Table'])
})

it.each(['Pufe Sicily', 'Sicily Ottoman', 'ottoman Sicily'])('finds the individual module: %s', query => {
  expect(findResults(publicSearchProducts, query).found.map(p => p.route)).toEqual(['/product/sicily-modular-set?part=ottoman'])
})

describe('what visitors type', () => {
  const ids = query => findResults(publicSearchProducts, query).found.map(product => product.id)
  const kinds = query => findResults(publicSearchProducts, query).found.map(product => product.category)

  it.each([['guarda-sol', ['gu', 'gua', 'guarda-', 'guarda-so']], ['mobiliário', ['mob', 'mobiliár']], ['umbrella', ['umb', 'umbrell']], ['grelhador', ['grelhad']]])(
    'finds "%s" while it is being typed', (word, beginnings) => {
      for (const typed of beginnings) expect(ids(typed), typed).toEqual(ids(word))
    })

  it.each([['3x3', '300x300 cm'], ['parasol 3 x 3 m', 'parasol 300x300'], ['3 metros', '300 cm'], ['3,5 m', '350 cm'], ['0,9 m', '90 cm'], ['3.5m parasol', 'parasol 350 cm']])('reads "%s" as "%s"', (metres, cm) => {
    expect(ids(metres).length).toBeGreaterThan(0)
    expect(ids(metres)).toEqual(ids(cm))
  })

  it('finds furniture by the sizes of its page', () => {
    expect(ids('Florida 240 cm')).toEqual(['florida-dining'])
    expect(ids('bar table 160 cm')).toEqual(['bora-bora-slim'])
    expect(ids('sofa 273 cm')).toContain('berlin-modular-sofa')
  })

  it.each(['conjunto de jardim', 'garden set', 'mesa de teca', 'mesa de madeira', 'outdoor bar', 'bar exterior'])('puts the furniture before the kitchens for "%s"', query => {
    const found = kinds(query)
    expect(found[0]).not.toBe('kitchen')
    expect(found.lastIndexOf(found.findLast(kind => kind !== 'kitchen'))).toBe(found.includes('kitchen') ? found.indexOf('kitchen') - 1 : found.length - 1)
  })

  it.each([['cadiera', 'cadeira'], ['soffa', 'sofa'], ['messa', 'mesa'], ['umbrela', 'umbrella'], ['poltorna', 'poltrona'], ['tabel', 'table'], ['baly', 'bali'], ['glaz', 'glatz'], ['borabora', 'bora bora'], ['alutwist', 'alu twist']])(
    'forgives "%s"', (typed, meant) => {
      expect(ids(meant).length).toBeGreaterThan(0)
      expect(ids(typed).sort()).toEqual(ids(meant).sort())
    })

  it.each([['loveseat', 'sofa'], ['mesa lateral', 'mesa de apoio'], ['banqueta', 'banco de bar'], ['patio furniture', 'garden furniture'], ['sofá em L', 'sofá de canto'], ['varanda', 'balcony'], ['resistente ao vento', 'wind resistant']])(
    'knows "%s" as "%s"', (typed, meant) => {
      expect(ids(typed).length).toBeGreaterThan(0)
      expect(ids(typed).sort()).toEqual(ids(meant).sort())
    })

  it.each([['entrega', 'contact'], ['garantia', 'contact'], ['horário', 'showrooms'], ['opening hours', 'showrooms'], ['cuidados', 'after-care'], ['amostras', 'materials'], ['samples', 'materials'], ['projetos', 'projects'], ['favoritos', 'terrace']])(
    'takes "%s" to a page and not to a product', (query, key) => {
      expect(ids(query)).toEqual([])
      expect(pagesFor(query).map(page => page.key)).toContain(key)
    })
})
