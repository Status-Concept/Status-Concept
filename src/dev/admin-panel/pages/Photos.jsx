import { useMemo, useState } from 'react'
import { usePanel } from '../state'
import { countPhotos, siteTree, trail } from '../tree'
import { Button, Drawer, Field, moved, Page, Photo, plural, Tag } from '../ui'

function Folder({ folder, open, chosen, onOpen, onChoose }) {
  const isOpen = open.has(folder.id)
  return (
    <li>
      <div className={chosen === folder.id ? 'is-chosen' : ''}>
        {folder.children
          ? <button type="button" className="ap-twist" aria-expanded={isOpen} aria-label={`${isOpen ? 'Fechar' : 'Abrir'} ${folder.name}`} onClick={() => onOpen(folder.id)}><svg viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true"><path d="M4 2l4 4-4 4" /></svg></button>
          : <i aria-hidden="true" />}
        <button type="button" className="ap-folder" aria-current={chosen === folder.id || undefined} onClick={() => onChoose(folder)}>{folder.name}<small>{countPhotos(folder)}</small></button>
      </div>
      {folder.children && isOpen && <ul>{folder.children.map(child => <Folder key={child.id} folder={child} {...{ open, chosen, onOpen, onChoose }} />)}</ul>}
    </li>
  )
}

/** What the panel says about a new photograph before it goes on the site. */
const checks = (picture, wide) => [
  [picture.width >= (wide ? 2400 : 1600), 'Tem tamanho que chegue', `Só tem ${picture.width} píxeis de largura. Neste lugar pedem-se ${wide ? 2400 : 1600}.`],
  [wide ? picture.width > picture.height : true, 'Tem o formato certo', 'Está ao alto e este lugar é largo. As pontas vão ser cortadas.'],
  [Boolean(picture.alt), 'Tem descrição', 'Falta a descrição para quem não vê a fotografia.'],
]

function PhotoDrawer({ photo, place, state, onClose, onSave }) {
  const [picture, setPicture] = useState(null)
  const [alt, setAlt] = useState(state.alt ?? '')
  const [altEn, setAltEn] = useState(state.altEn ?? '')
  const [made, setMade] = useState(state.made ?? Boolean(photo.made))
  const choose = event => {
    const file = event.target.files[0]
    if (!file) return
    const src = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => setPicture({ src, width: image.naturalWidth, height: image.naturalHeight })
    image.src = src
  }
  const now = state.src || photo.src
  return (
    <Drawer title={photo.name} onClose={onClose} footer={<><Button kind="solid" onClick={() => onSave({ src: picture?.src || state.src, before: picture ? now : state.before, alt, altEn, made })}>Guardar mudança</Button>{state.before && <Button onClick={() => onSave({ src: state.before, before: now, alt, altEn, made })}>Repor a anterior</Button>}</>}>
      <p className="ap-facts">{place}</p>
      <div className={picture ? 'ap-swap' : ''}>
        <figure><Photo src={now} srcSet={state.src ? undefined : photo.srcSet} sizes="500px" alt="" />{picture && <figcaption>Agora no site</figcaption>}</figure>
        {picture && <figure><img src={picture.src} alt="" /><figcaption>Nova</figcaption></figure>}
      </div>
      <label className="ap-drop ap-file">{picture ? 'Escolher outra fotografia' : 'Escolher uma fotografia nova, ou largá-la aqui'}<input type="file" accept="image/*" onChange={choose} /></label>
      {picture && <ul className="ap-checks">{checks({ ...picture, alt }, photo.wide).map(([good, yes, no]) => <li key={yes}><Tag tone={good ? 'good' : 'bad'}>{good ? yes : no}</Tag></li>)}</ul>}
      <Field label="Descrição em português" hint="O que se vê, numa frase"><textarea rows={2} value={alt} onChange={event => setAlt(event.target.value)} placeholder="Sofá de canto cinzento num terraço junto ao jardim" /></Field>
      <Field label="Descrição em inglês"><textarea rows={2} lang="en" value={altEn} onChange={event => setAltEn(event.target.value)} placeholder="Grey corner sofa on a terrace beside the garden" /></Field>
      <label className="ap-tick"><input type="checkbox" checked={made} onChange={event => setMade(event.target.checked)} />O cenário foi criado com inteligência artificial</label>
    </Drawer>
  )
}

export default function Photos() {
  const { slides, photos, setPhotos, change, say } = usePanel()
  const tree = useMemo(() => siteTree(slides), [slides])
  const [open, setOpen] = useState(new Set(['home', 'products']))
  const [chosen, setChosen] = useState('home-slides')
  const [search, setSearch] = useState('')
  const [photo, setPhoto] = useState(null)
  const [order, setOrder] = useState({})
  const [dragged, setDragged] = useState(null)
  const path = trail(tree, chosen) || [tree[0]]
  const folder = path.at(-1)
  const toggle = id => setOpen(now => new Set(now.has(id) ? [...now].filter(item => item !== id) : [...now, id]))
  const choose = item => { setChosen(item.id); if (item.children) setOpen(now => new Set([...now, item.id])) }
  const words = search.trim().toLocaleLowerCase('pt')
  const found = useMemo(() => {
    if (!words) return []
    const all = folders => folders.flatMap(item => [item, ...all(item.children || [])])
    return all(tree).filter(item => item.name.toLocaleLowerCase('pt').includes(words)).slice(0, 14)
  }, [tree, words])
  const list = folder.photos && (order[folder.id] ? order[folder.id].map(id => folder.photos.find(item => item.id === id)).filter(Boolean) : folder.photos)
  const place = path.map(item => item.name).join(' / ')
  const move = (from, to) => {
    if (to < 0 || to >= list.length || from === to) return
    setOrder(now => ({ ...now, [folder.id]: moved(list, from, to).map(item => item.id) }))
    change('order-' + folder.id, `Fotografias: nova ordem em ${folder.name}`)
  }
  const save = values => { setPhotos(now => ({ ...now, [photo.id]: values })); change('photo-' + photo.id, `Fotografia: ${folder.name}, ${photo.name}`); setPhoto(null); say('Guardado. Falta publicar.') }
  return (
    <Page title="Fotografias" lead="O site em árvore. Abra o lugar que quer mudar e carregue na fotografia.">
      <div className="ap-photos">
        <div className="ap-tree">
          <input type="search" aria-label="Procurar uma peça ou um lugar" placeholder="Procurar peça ou lugar" value={search} onChange={event => setSearch(event.target.value)} />
          {words
            ? <ul>{found.map(item => <li key={item.id}><div className={chosen === item.id ? 'is-chosen' : ''}><button type="button" className="ap-folder" onClick={() => choose(item)}>{item.name}<small>{countPhotos(item)}</small></button></div></li>)}{!found.length && <li className="ap-note">Nada com esse nome.</li>}</ul>
            : <ul>{tree.map(item => <Folder key={item.id} folder={item} open={open} chosen={chosen} onOpen={toggle} onChoose={choose} />)}</ul>}
        </div>
        <section aria-label={folder.name}>
          <nav className="ap-path" aria-label="Onde está">{path.map((item, index) => index < path.length - 1 ? <span key={item.id}><button type="button" onClick={() => choose(item)}>{item.name}</button> / </span> : <b key={item.id}>{item.name}</b>)}</nav>
          <div className="ap-section-head"><h2>{plural(countPhotos(folder), 'fotografia', 'fotografias')}</h2>{list && <label className="ap-button ap-button--line ap-file">Acrescentar fotografia<input type="file" accept="image/*" onChange={() => say('No painel verdadeiro, a fotografia entra no fim da lista.')} /></label>}</div>
          {list
            ? <ol className={'ap-photo-grid' + (list[0]?.wide ? ' is-wide' : '')}>{list.map((item, index) => {
              const state = photos[item.id] || {}
              return (
                <li key={item.id} draggable onDragStart={event => { event.dataTransfer.setData('text/plain', ''); setDragged(index) }} onDragOver={event => event.preventDefault()} onDrop={() => move(dragged, index)}>
                  <button type="button" onClick={() => setPhoto(item)}><Photo src={state.src || item.src} srcSet={state.src ? undefined : item.srcSet} sizes="300px" cover={item.wide} /><span>{item.name}{(state.made ?? item.made) && <small>Cenário criado com IA</small>}{photos[item.id] && <small className="is-new">Mudada</small>}</span></button>
                  {list.length > 1 && <span className="ap-order"><button type="button" disabled={!index} onClick={() => move(index, index - 1)} aria-label={`Passar ${item.name} para antes`}>Antes</button><button type="button" disabled={index === list.length - 1} onClick={() => move(index, index + 1)} aria-label={`Passar ${item.name} para depois`}>Depois</button></span>}
                </li>
              )
            })}</ol>
            : <ul className="ap-folder-grid">{folder.children.map(item => {
              const first = item.photos?.[0] || (function dig(next) { return next.photos?.[0] || (next.children?.length ? dig(next.children[0]) : null) })(item)
              return <li key={item.id}><button type="button" onClick={() => choose(item)}>{first && <Photo src={photos[first.id]?.src || first.src} sizes="240px" cover={first.wide} />}<b>{item.name}</b><small>{plural(countPhotos(item), 'fotografia', 'fotografias')}</small></button></li>
            })}</ul>}
        </section>
      </div>
      {photo && <PhotoDrawer key={photo.id} photo={photo} place={place} state={photos[photo.id] || {}} onClose={() => setPhoto(null)} onSave={save} />}
    </Page>
  )
}
