import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { usePanel } from '../state'
import { categories, categoryName, productById, products } from '../sample'
import { Button, Choice, Drawer, Field, Page, Photo, plural, Switch, Tag } from '../ui'

const missing = product => [!product.sized && 'medidas', product.pictures.length < 2 && 'segunda fotografia', !product.scene && 'ambiente', !product.text && 'texto'].filter(Boolean)
const labels = [['', 'Sem etiqueta'], ['new', 'Novo'], ['favourite', 'O mais pedido'], ['stock', 'Em stock'], ['last', 'Últimas unidades']]

function Sheet({ product, onClose }) {
  const { edits, setEdits, change, say } = usePanel()
  const [draft, setDraft] = useState({ name: product.name, nameEn: product.nameEn, text: product.text, textEn: product.textEn, width: '', depth: '', height: '', label: '', hidden: false, ...edits[product.id] })
  const [language, setLanguage] = useState('pt')
  const set = values => setDraft(now => ({ ...now, ...values }))
  const save = () => { setEdits(now => ({ ...now, [product.id]: draft })); change('product-' + product.id, `Produto: ${draft.name}`); say('Guardado. Falta publicar.'); onClose() }
  const gaps = missing(product)
  const pt = language === 'pt'
  return (
    <Drawer title={draft.name} onClose={onClose} footer={<><Button kind="solid" onClick={save}>Guardar mudança</Button><Button onClick={() => say('No painel verdadeiro, abre a página da peça tal como vai ficar.')}>Ver no site</Button></>}>
      <Photo className="ap-form-photo" src={product.cover} sizes="500px" />
      <p className="ap-facts">{categoryName(product.category)}, coleção {product.collection}. {plural(product.pictures.length, 'fotografia', 'fotografias')}. <Link to="/fotografias">Mudar fotografias</Link></p>
      {gaps.length > 0 && <p><Tag tone="warm">Falta: {gaps.join(', ')}</Tag></p>}
      <Choice label="Língua" value={language} onChange={setLanguage} options={[['pt', 'Português'], ['en', 'Inglês']]} />
      <Field label="Nome"><input lang={language} value={pt ? draft.name : draft.nameEn} onChange={event => set({ [pt ? 'name' : 'nameEn']: event.target.value })} /></Field>
      <Field label="Texto"><textarea lang={language} rows={4} value={pt ? draft.text : draft.textEn} onChange={event => set({ [pt ? 'text' : 'textEn']: event.target.value })} /></Field>
      <fieldset><legend>Medidas em centímetros</legend><div className="ap-triple">{[['width', 'Largura'], ['depth', 'Profundidade'], ['height', 'Altura']].map(([key, name]) => <Field key={key} label={name}><input inputMode="decimal" value={draft[key]} onChange={event => set({ [key]: event.target.value })} /></Field>)}</div><small>{product.sized ? 'Esta peça já tem medidas no site. Preencha só para as trocar.' : 'Só se escreve o que foi medido ou veio do fabricante.'}</small></fieldset>
      <Field label="Etiqueta"><select value={draft.label} onChange={event => set({ label: event.target.value })}>{labels.map(([key, name]) => <option key={key} value={key}>{name}</option>)}</select></Field>
      {product.materials.length > 0 && <div><h3>Materiais no site</h3><ul className="ap-plain">{product.materials.map(name => <li key={name} lang="en">{name}</li>)}</ul></div>}
      <Switch label="Esconder do site" note="A página deixa de aparecer, mas nada se perde" checked={draft.hidden} onChange={hidden => set({ hidden })} />
    </Drawer>
  )
}

export default function Products() {
  const { edits } = usePanel()
  const { '*': address } = useParams()
  const navigate = useNavigate()
  const [category, setCategory] = useState('lounge')
  const [search, setSearch] = useState('')
  const [gap, setGap] = useState('')
  const words = search.trim().toLocaleLowerCase('pt')
  const list = products.filter(product => (words ? product.name.toLocaleLowerCase('pt').includes(words) : product.category === category) && (!gap || missing(product).includes(gap)))
  const open = productById[address.split('/')[1]]
  const count = name => products.filter(product => missing(product).includes(name)).length
  return (
    <Page title="Produtos" lead={`${products.length} peças no site. Faltam medidas em ${count('medidas')} e fotografia de ambiente em ${count('ambiente')}.`}>
      <div className="ap-filters">
        <Choice label="Categoria" value={words ? '' : category} onChange={key => { setCategory(key); setSearch('') }} options={categories} />
        <div>
          <input type="search" aria-label="Procurar peça" placeholder="Procurar peça" value={search} onChange={event => setSearch(event.target.value)} />
          <select aria-label="O que falta" value={gap} onChange={event => setGap(event.target.value)}><option value="">Todas as fichas</option><option value="medidas">Sem medidas</option><option value="ambiente">Sem ambiente</option><option value="segunda fotografia">Só com uma fotografia</option></select>
        </div>
      </div>
      <p className="ap-note" role="status">{plural(list.length, 'peça', 'peças')}</p>
      <ul className="ap-products">
        {list.map(product => {
          const edit = edits[product.id]
          return <li key={product.id} className={edit?.hidden ? 'is-off' : ''}><button type="button" onClick={() => navigate('/produtos/' + product.id)}><Photo src={product.cover} sizes="260px" /><b>{edit?.name || product.name}</b><small>{edit?.hidden ? 'Escondida' : missing(product).length ? 'Falta: ' + missing(product).join(', ') : 'Ficha completa'}</small>{edit && <small className="is-new">Mudada</small>}</button></li>
        })}
      </ul>
      {!list.length && <p className="ap-note">Nenhuma peça com essa procura.</p>}
      {open && <Sheet key={open.id} product={open} onClose={() => navigate('/produtos')} />}
    </Page>
  )
}
