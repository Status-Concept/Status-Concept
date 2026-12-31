import { useState } from 'react'
import { heroImages } from '../../../data/homeHero'
import { Button, Field } from '../ui'

// The four colours of the Google mark, as its rules ask for on a white button.
const Google = () => <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#4285F4" d="M47.5 24.6c0-1.6-.1-3.1-.4-4.6H24v9h13.2c-.6 3-2.3 5.6-4.9 7.3v6.1h7.9c4.6-4.300 7.3-10.500 7.3-17.8z" /><path fill="#34A853" d="M24 48c6.600 0 12.2-2.200 16.2-5.9l-7.9-6.1c-2.200 1.5-5 2.3-8.300 2.3-6.400 0-11.8-4.3-13.7-10.100H2.1v6.300C6.100 42.600 14.400 48 24 48z" /><path fill="#FBBC05" d="M10.300 28.2c-.5-1.5-.8-3-.8-4.6s.3-3.200.8-4.6v-6.300H2.100C.5 16 0 19.900 0 23.6s.5 7.600 2.100 10.9l8.2-6.3z" /><path fill="#EA4335" d="M24 9.5c3.600 0 6.800 1.200 9.300 3.7l7-7C36.200 2.400 30.600 0 24 0 14.400 0 6.100 5.400 2.100 13.3l8.200 6.300C12.200 13.800 17.600 9.500 24 9.5z" /></svg>

export default function SignIn({ onEnter }) {
  const [byEmail, setByEmail] = useState(false)
  const image = heroImages[1]
  return (
    <main className="ac-sign" id="conteudo">
      <div>
        <h1>Guarde o seu terraço.</h1>
        <p>Os favoritos, os tecidos que escolheu e os pedidos ficam consigo no telemóvel e no computador.</p>
        <button type="button" className="ac-google" onClick={onEnter}><Google />Continuar com o Google</button>
        {byEmail
          ? <form onSubmit={event => { event.preventDefault(); onEnter() }}><Field label="Email" hint="Recebe uma ligação para entrar. Não precisa de palavra-passe."><input type="email" required autoComplete="off" placeholder="nome@example.com" /></Field><Button kind="solid" type="submit">Receber a ligação</Button></form>
          : <Button kind="quiet" onClick={() => setByEmail(true)}>Usar o email</Button>}
        <small>No desenho, qualquer dos botões entra na conta de exemplo. Nada é enviado.</small>
      </div>
      <img src={image.src} srcSet={image.srcSet} sizes="(max-width: 900px) 100vw, 55vw" alt={image.altPt} />
    </main>
  )
}
