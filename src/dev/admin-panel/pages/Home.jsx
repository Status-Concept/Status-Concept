import { Link } from 'react-router-dom'
import { usePanel } from '../state'
import { days, productById, products, searches, top } from '../sample'
import { age, Photo, plural, Section } from '../ui'

const inWords = ['Nenhum pedido', 'Um pedido', 'Dois pedidos', 'Três pedidos', 'Quatro pedidos', 'Cinco pedidos']
const sum = list => list.reduce((total, day) => total + day.visits, 0)

export default function Home() {
  const { requests, slides, role } = usePanel()
  const waiting = requests.filter(request => request.stage === 'new').sort((a, b) => b.hours - a.hours)
  const week = sum(days.slice(-7)), before = sum(days.slice(-14, -7))
  const slide = slides.find(item => item.on)
  const small = products.filter(product => !product.sized).length
  const empty = searches.filter(([, , found]) => !found)
  const numbers = [
    ['Visitas', week.toLocaleString('pt-PT'), `${week >= before ? '+' : '−'}${Math.abs(Math.round((week / before - 1) * 100))}% do que na semana anterior`, '/estatisticas'],
    ['Pedidos', String(requests.filter(request => request.hours < 168).length), 'Mais 2 do que na semana anterior', '/pedidos'],
    ['Peças vendidas', '23', 'De três vendas', '/vendas'],
    ['Primeira resposta', '5 h', 'A meta é responder no próprio dia', '/estatisticas'],
  ]
  const notices = [
    ['1 pedido com o contacto atrasado', 'João Exemplo, orçamento enviado há 7 dias', '/pedidos', 'admin sales'],
    [`${small} peças sem medidas`, 'É o que mais falta nas fichas', '/produtos', 'admin'],
    [`${empty.length} pesquisas sem resultado`, empty.map(([word]) => word).join(', '), '/estatisticas', 'admin sales'],
    ['Oxford Modular: 476 visitas e 2 pedidos', 'Vale a pena rever a fotografia e as medidas', '/estatisticas', 'admin sales'],
  ].filter(([, , , who]) => who.includes(role))
  return (
    <div className="ap-page">
      <div className="ap-home-top">
        <div>
          <h1 className="ap-hello">{inWords[waiting.length] || waiting.length + ' pedidos'} por responder.{waiting[0] && <span> O mais antigo chegou {age(waiting[0].hours)}.</span>}</h1>
          <ul className="ap-waiting">
            {waiting.map(request => (
              <li key={request.id}>
                <Link to={'/pedidos/' + request.id}>
                  <Photo src={productById[request.pieces[0][0]].cover} sizes="96px" />
                  <span><b>{request.customer}</b><small>{request.pieces.map(([id, count]) => `${count} × ${productById[id].name}`).join(', ')}</small></span>
                  <time>{age(request.hours)}</time>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        {slide && (
          <figure className="ap-on-air">
            <img src={slide.src} srcSet={slide.srcSet} sizes="(max-width: 1000px) 100vw, 44vw" alt={slide.alt} style={{ objectPosition: `${slide.x}% ${slide.y}%` }} />
            <figcaption><span>A abrir o site agora: {slide.title}</span>{role === 'admin' && <Link to="/pagina-inicial">Mudar o carrossel</Link>}</figcaption>
          </figure>
        )}
      </div>

      <Section title="Os últimos 7 dias">
        <dl className="ap-numbers">
          {numbers.map(([name, value, note, to]) => <div key={name}><dt><Link to={to}>{name}</Link></dt><dd>{value}</dd><dd className="ap-small">{note}</dd></div>)}
        </dl>
      </Section>

      <div className="ap-columns-2">
        <Section title="As peças mais vistas" action={<Link className="ap-link" to="/estatisticas">Ver estatísticas</Link>}>
          <ol className="ap-top-pieces">
            {top('views', 5).map(product => <li key={product.id}><Photo src={product.cover} sizes="160px" /><b>{product.name}</b><small>{plural(product.views, 'visita', 'visitas')}, {plural(product.asked, 'pedido', 'pedidos')}</small></li>)}
          </ol>
        </Section>
        <Section title="A precisar de atenção">
          <ul className="ap-notices">{notices.map(([title, note, to]) => <li key={title}><Link to={to}><b>{title}</b><small>{note}</small></Link></li>)}</ul>
        </Section>
      </div>
    </div>
  )
}
