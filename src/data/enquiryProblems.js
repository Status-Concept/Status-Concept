// Why an enquiry did not leave, in the words of the page: what to do now, and whether to offer the other ways to reach us.
const PROBLEMS = {
  waiting: ['The check that you are not a robot is not finished. Complete it above the button, then send again.',
    'A verificação de que não é um robô ainda não terminou. Complete-a acima do botão e envie de novo.'],
  blocked: ['The check that you are not a robot did not load, so the enquiry cannot leave from here.',
    'A verificação de que não é um robô não carregou, por isso o pedido não pode seguir por aqui.'],
  refused: ['We could not confirm that you are not a robot. Repeat the check and send again.',
    'Não conseguimos confirmar que não é um robô. Repita a verificação e envie de novo.'],
  busy: ['There have been many enquiries in a short time. Wait a minute and send again.',
    'Houve muitos pedidos em pouco tempo. Espere um minuto e envie de novo.'],
  long: ['The message is too long to send. Shorten it and send again.',
    'A mensagem é demasiado longa para enviar. Encurte-a e envie de novo.'],
  failed: ["We couldn't send your enquiry just now. Please try again.",
    'Não conseguimos enviar o seu pedido agora. Tente novamente.'],
}

const BY_STATUS = { 403: 'refused', 413: 'long', 429: 'busy' }

/** The problem behind an error of sendEnquiry. */
export const problemOf = error => BY_STATUS[error?.status] || 'failed'

export const problemText = (problem, pt) => PROBLEMS[problem][pt ? 1 : 0]

/** Whoever only has to finish the check needs no other way to write. */
export const offersContacts = problem => problem !== 'waiting'
