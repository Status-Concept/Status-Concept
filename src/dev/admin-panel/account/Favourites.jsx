import { useState } from 'react'
import { productById } from '../sample'
import { Button, Field, Photo, plural } from '../ui'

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
      <h1>Favoritos</h1>
      <div className="ac-lists">
        <div className="ap-choice" role="group" aria-label="Listas">{lists.map(item => <button key={item.id} type="button" aria-pressed={item.id === list.id} onClick={() => { setChosen(item.id); setSaid('') }}>{item.name} <small>{item.pieces.length}</small></button>)}</div>
        {adding ? <form onSubmit={create}><input aria-label="Nome da lista" placeholder="Varanda, casa da praia" value={name} onChange={event => setName(event.target.value)} /><Button type="submit">Criar</Button></form> : <Button kind="quiet" onClick={() => setAdding(true)}>Criar lista</Button>}
      </div>
      <ul className="ac-pieces">
        {list.pieces.map(id => (
          <li key={id}>
            <Photo src={productById[id].cover} sizes="(max-width: 700px) 45vw, 300px" />
            <b>{productById[id].name}</b><small>{productById[id].collection}</small>
            <div className="ap-actions">
              <select aria-label={`Mudar ${productById[id].name} de lista`} value="" onChange={event => send(id, event.target.value)}><option value="">Mudar de lista</option>{lists.filter(item => item.id !== list.id).map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select>
              <Button kind="quiet" onClick={() => send(id, '')}>Retirar</Button>
            </div>
          </li>
        ))}
      </ul>
      {!list.pieces.length && <p className="ap-note ap-gap">Esta lista está vazia. Carregue no coração de uma peça do site para a guardar aqui.</p>}
      <div className="ac-list-end">
        <Field label="Nota para mim"><textarea rows={2} value={list.note} onChange={event => edit({ note: event.target.value })} placeholder="Medidas, dúvidas, ideias" /></Field>
        <div className="ap-actions"><Button kind="solid" disabled={!list.pieces.length} onClick={() => setSaid('No site verdadeiro, as peças seguem já escritas no pedido.')}>{list.pieces.length ? `Pedir ${plural(list.pieces.length, 'peça', 'peças')}` : 'Pedir estas peças'}</Button><Button onClick={() => setSaid('No site verdadeiro, recebe uma ligação para enviar a quem quiser.')}>Partilhar lista</Button></div>
        <p className="ap-note" role="status">{said}</p>
      </div>
    </>
  )
}
