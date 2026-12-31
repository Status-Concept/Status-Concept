import { useState } from 'react'
import { usePanel } from '../state'
import { productById, products, top } from '../sample'
import { Arrow, Button, Choice, Field, moved, Page, Photo, Section, Switch } from '../ui'

const pieces = [...products].sort((a, b) => a.name.localeCompare(b.name, 'pt'))

export default function Homepage() {
  const { slides, setSlides, settings, setSettings, change, say } = usePanel()
  const [chosen, setChosen] = useState(slides[0].id)
  const [screen, setScreen] = useState('desktop')
  const [dragged, setDragged] = useState(null)
  const [featured, setFeatured] = useState(['tahiti-2', 'laguna-dining-table', 'gibraltar', 'manila'])
  const index = Math.max(0, slides.findIndex(slide => slide.id === chosen))
  const slide = slides[index]
  const edit = (values, label) => { setSlides(now => now.map(item => item.id === slide.id ? { ...item, ...values } : item)); change('slide-' + slide.id, label || `Carrossel: ${slide.title}`) }
  const move = (from, to) => { setSlides(now => moved(now, from, to)); if (to >= 0 && to < slides.length && to !== from) change('slides-order', 'Carrossel: nova ordem') }
  const replace = event => {
    const file = event.target.files[0]
    event.target.value = ''
    if (file) edit({ src: URL.createObjectURL(file), srcSet: undefined }, `Carrossel: nova fotografia em ${slide.title}`)
  }
  const add = () => {
    if (slides.length >= 7) return say('O carrossel leva até 7 imagens.')
    const fresh = { ...slides[0], id: 'slide-new-' + slides.length + slides.map(item => item.id).join('').length, src: '/photography/category-lounge-v1-1440.webp', srcSet: undefined, title: 'Imagem nova', alt: '', altEn: '', link: '/products/lounge', x: 50, y: 50, on: false }
    setSlides(now => [...now, fresh]); setChosen(fresh.id); change('slide-' + fresh.id, 'Carrossel: imagem nova')
  }
  const remove = () => { setSlides(now => now.filter(item => item.id !== slide.id)); setChosen(slides[index ? index - 1 : 1].id); change('slide-' + slide.id, `Carrossel: retirada ${slide.title}`) }
  const shown = settings.highlights === 'chosen' ? featured.map(id => productById[id]) : top(settings.highlights === 'seen' ? 'views' : 'sold', 4)
  const point = event => {
    const area = event.currentTarget.getBoundingClientRect()
    edit({ x: Math.round((event.clientX - area.left) / area.width * 100), y: Math.round((event.clientY - area.top) / area.height * 100) }, `Carrossel: corte de ${slide.title}`)
  }
  return (
    <Page title="Página inicial" lead="O que se vê ao abrir o site." actions={<Choice label="Ecrã" value={screen} onChange={setScreen} options={[['desktop', 'Computador'], ['phone', 'Telemóvel']]} />}>
      <div className={'ap-hero-edit is-' + screen}>
        <div className="ap-hero-stage">
          <figure className="ap-hero-view">
            <img src={slide.src} srcSet={slide.srcSet} sizes="70vw" alt={slide.alt} style={{ objectPosition: `${slide.x}% ${slide.y}%` }} />
            <button type="button" className="ap-focus-area" onClick={point} aria-label="Escolher o ponto que fica sempre à vista"><i style={{ left: slide.x + '%', top: slide.y + '%' }} /></button>
            <figcaption>{slide.title}</figcaption>
          </figure>
          <p className="ap-note">Carregue na fotografia para escolher o ponto que nunca é cortado.</p>
        </div>
        <div className="ap-hero-fields">
          <h2>Imagem {index + 1} de {slides.length}</h2>
          <Field label="Legenda"><input value={slide.title} onChange={event => edit({ title: event.target.value })} /></Field>
          <Field label="Abre a página"><select value={slide.link} onChange={event => edit({ link: event.target.value })}>
            {!pieces.some(product => '/product/' + product.id === slide.link) && <option value={slide.link}>{slide.link.startsWith('/product') ? slide.title : 'Página de categoria'}</option>}
            {pieces.map(product => <option key={product.id} value={'/product/' + product.id}>{product.name}</option>)}
          </select></Field>
          <Field label="Descrição em português" hint="Para quem não vê a fotografia, e para o Google"><textarea rows={2} value={slide.alt} onChange={event => edit({ alt: event.target.value })} /></Field>
          <Field label="Descrição em inglês"><textarea rows={2} lang="en" value={slide.altEn} onChange={event => edit({ altEn: event.target.value })} /></Field>
          <div className="ap-pair">
            <Field label="Mostrar de"><input type="date" value={slide.from} onChange={event => edit({ from: event.target.value })} /></Field>
            <Field label="Até"><input type="date" value={slide.to} onChange={event => edit({ to: event.target.value })} /></Field>
          </div>
          <Switch label="Mostrar no site" checked={slide.on} onChange={on => on || slides.filter(item => item.on).length > 1 ? edit({ on }) : say('Tem de ficar pelo menos uma imagem.')} />
          <div className="ap-actions">
            <label className="ap-button ap-button--line ap-file">Trocar fotografia<input type="file" accept="image/*" onChange={replace} /></label>
            {slides.length > 1 && <Button kind="quiet" onClick={remove}>Retirar</Button>}
          </div>
        </div>
      </div>

      <Section title="Ordem do carrossel" note="Arraste para mudar a ordem, ou use as setas." action={<Button onClick={add}>Acrescentar imagem</Button>}>
        <ol className="ap-slides">
          {slides.map((item, place) => (
            <li key={item.id} className={(item.id === slide.id ? 'is-chosen ' : '') + (item.on ? '' : 'is-off')} draggable onDragStart={event => { event.dataTransfer.setData('text/plain', ''); setDragged(place) }} onDragOver={event => event.preventDefault()} onDrop={() => { move(dragged, place); setDragged(null) }}>
              <button type="button" onClick={() => setChosen(item.id)} aria-pressed={item.id === slide.id}><img src={item.src} srcSet={item.srcSet} sizes="240px" alt="" style={{ objectPosition: `${item.x}% ${item.y}%` }} /><span>{item.title}{!item.on && <small>Escondida</small>}</span></button>
              <div><button type="button" disabled={!place} onClick={() => move(place, place - 1)} aria-label={`Passar ${item.title} para antes`}><Arrow back /></button><button type="button" disabled={place === slides.length - 1} onClick={() => move(place, place + 1)} aria-label={`Passar ${item.title} para depois`}><Arrow /></button></div>
            </li>
          ))}
        </ol>
        <label className="ap-range"><span>Tempo de cada imagem</span><input type="range" min="4" max="12" value={settings.seconds} onChange={event => { setSettings(now => ({ ...now, seconds: +event.target.value })); change('seconds', 'Carrossel: tempo de cada imagem') }} /><b>{settings.seconds} s</b></label>
      </Section>

      <Section title="Peças em destaque" action={<Choice label="Como se escolhem" value={settings.highlights} onChange={highlights => { setSettings(now => ({ ...now, highlights })); change('highlights', 'Destaques da página inicial') }} options={[['chosen', 'À mão'], ['seen', 'Mais vistas'], ['sold', 'Mais vendidas']]} />}>
        <ul className="ap-featured">
          {shown.map((product, place) => (
            <li key={product.id}>
              <Photo src={product.cover} sizes="260px" />
              {settings.highlights === 'chosen'
                ? <select aria-label={`Destaque ${place + 1}`} value={product.id} onChange={event => { setFeatured(now => now.map((id, other) => other === place ? event.target.value : id)); change('highlights', 'Destaques da página inicial') }}>{pieces.filter(piece => piece.id === product.id || !featured.includes(piece.id)).map(piece => <option key={piece.id} value={piece.id}>{piece.name}</option>)}</select>
                : <b>{product.name}</b>}
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Filme" note="Oxford em destaque. Começa sem som e tem botão de pausa.">
        <div className="ap-film">
          <img src="/videos/oxford-collection-hero-20261105-poster.webp" alt="Imagem de espera do filme da Oxford" loading="lazy" />
          <div className="ap-actions"><Button onClick={() => say('No painel verdadeiro, escolhe-se aqui o filme novo.')}>Trocar filme</Button><Button kind="quiet" onClick={() => say('No painel verdadeiro, escolhe-se aqui a imagem de espera.')}>Trocar imagem de espera</Button></div>
        </div>
      </Section>
    </Page>
  )
}
