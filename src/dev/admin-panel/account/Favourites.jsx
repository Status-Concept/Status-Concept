import { useState } from 'react'
import { productById } from '../sample'
import { Button, Photo } from '../ui'

export default function Favourites({ lists, setLists }) {
  const [chosen, setChosen] = useState(lists[0].id)
  const [name, setName] = useState('')
  const [adding, setAdding] = useState(false)
  const [said, setSaid] = useState('')
  const list = lists.find(item => item.id === chosen) || lists[0]
  const edit = values => setLists(now => now.map(item => item.id === list.id ? { ...item, ...values } : item))
  const create = event => {
    event.preventDefault()
    if (!name.trim()) return
    const id = 'l' + lists.length + name
    setLists(now => [...now, { id, name: name.trim(), pieces: [], note: '' }]); setChosen(id); setName(''); setAdding(false)
  }
  const send = (piece, to) => setLists(now => now.map(item => item.id === list.id ? { ...item, pieces: item.pieces.filter(id => id !== piece) } : item.id === to && !item.pieces.includes(piece) ? { ...item, pieces: [...item.pieces, piece] } : item))
  return (
    <>
      <header className="ac-head">
        <h1>Favoritos</h1>
        <div className="ap-actions"><Button kind="quiet" onClick={() => setSaid('No site verdadeiro, recebe uma ligação para enviar.')}>Partilhar</Button><Button kind="solid" disabled={!list.pieces.length} onClick={() => setSaid('No site verdadeiro, as peças seguem no pedido.')}>Pedir proposta</Button></div>
      </header>
      <p className="ap-note" role="status">{said}</p>
      <div className="ac-lists">
        <div className="ap-choice" role="group" aria-label="Listas">{lists.map(item => <button key={item.id} type="button" aria-pressed={item.id === list.id} onClick={() => { setChosen(item.id); setSaid('') }}>{item.name} <small>{item.pieces.length}</small></button>)}</div>
        {adding ? <form onSubmit={create}><input autoFocus aria-label="Nome da lista" placeholder="Varanda" value={name} onChange={event => setName(event.target.value)} /><Button type="submit">Criar</Button></form> : <Button kind="quiet" onClick={() => setAdding(true)}>Nova lista</Button>}
      </div>
      <ul className="ac-pieces" key={list.id}>
        {list.pieces.map((id, index) => (
          <li key={id} data-reveal="" data-reveal-order={index % 4}>
            <Photo src={productById[id].cover} sizes="(max-width: 700px) 45vw, 400px" />
            <button type="button" className="ac-heart" aria-label={`Retirar ${productById[id].name}`} title="Retirar" onClick={() => send(id, '')}><Heart /></button>
            <h2>{productById[id].name}</h2>
            <select aria-label={`Mudar ${productById[id].name} de lista`} value="" onChange={event => send(id, event.target.value)}><option value="">{list.name}</option>{lists.filter(item => item.id !== list.id).map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
          </li>
        ))}
      </ul>
      {!list.pieces.length && <p className="ac-empty">Toque no coração de uma peça para a guardar aqui</p>}
      <textarea className="ac-memo" rows={2} aria-label="Nota para mim" value={list.note} onChange={event => edit({ note: event.target.value })} placeholder="Escrever uma nota" />
    </>
  )
}

const Heart = () => <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M12 20.5S3.5 15.6 3.5 9.4A4.6 4.6 0 0 1 12 6.9a4.6 4.6 0 0 1 8.5 2.5c0 6.2-8.5 11.1-8.5 11.1z" /></svg>
