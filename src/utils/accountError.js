// The account service explains itself in technical English. Visitors read what they can do about it.
const MESSAGES = {
  invalid_credentials: ['The email or the password is not right.', 'O email ou a palavra-passe não estão certos.'],
  email_not_confirmed: ['Confirm your email first: open the link we sent you.', 'Confirme primeiro o seu email: abra a ligação que lhe enviámos.'],
  user_already_exists: ['There is already an account with this email. Sign in instead.', 'Já existe uma conta com este email. Entre nessa conta.'],
  weak_password: ['Choose a longer or less common password.', 'Escolha uma palavra-passe mais longa ou menos comum.'],
  same_password: ['Choose a password different from the current one.', 'Escolha uma palavra-passe diferente da atual.'],
  over_request_rate_limit: ['Too many attempts. Wait a few minutes and try again.', 'Demasiadas tentativas. Espere uns minutos e tente novamente.'],
}
MESSAGES.email_exists = MESSAGES.user_already_exists
MESSAGES.over_email_send_rate_limit = MESSAGES.over_request_rate_limit

// A link that expired or was used before comes back with an error in its address.
export const brokenLink = address => /[#&?]error(_code)?=/.test(address || '')

export const accountError = (error, pt, [en, ptText]) => (MESSAGES[error?.code] || [en, ptText])[pt ? 1 : 0]
