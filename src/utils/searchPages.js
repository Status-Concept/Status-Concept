import { normalizeSearchText } from './searchText'

// The pages of the site that answer a question, in English and in Portuguese. A question no page answers goes to the contact.
export const PAGE_LINKS = [
  { key: 'showrooms', label: ['Showrooms', 'Showrooms'], eyebrow: ['Visit', 'Visitar'], path: '/about', keywords: 'showroom showrooms visit directions almancil quinta do lago loja exposicao morada address where onde horario horarios de abertura opening hours open aberto fecho closing' },
  { key: 'inspiration', label: ['Inspiration', 'Inspiração'], eyebrow: ['Photographs', 'Fotografias'], path: '/images#dining', keywords: 'inspiration inspiracao dining set sets conjunto conjuntos de jantar ambiente ambientes' },
  { key: 'materials', label: ['Materials', 'Materiais'], eyebrow: ['Finishes', 'Acabamentos'], path: '/fabric-library', keywords: 'materials materiais material fabrics tecidos samples sample amostras amostra de tecido tecidos fabric colours colors cores acabamentos finishes' },
  { key: 'after-care', label: ['Furniture care', 'Cuidados com o mobiliário'], eyebrow: ['Looking after your furniture', 'Cuidar do mobiliário'], path: '/after-care', keywords: 'after care aftercare cuidados cuidar cleaning clean limpeza limpar maintenance manutencao' },
  { key: 'projects', label: ['Projects', 'Projetos'], eyebrow: ['Our work', 'O nosso trabalho'], path: '/projects', keywords: 'projects project projetos projeto' },
  { key: 'terrace', label: ['My Terrace', 'O meu terraço'], eyebrow: ['Your list', 'A sua lista'], path: '/favorites', keywords: 'my terrace o meu terraco favourites favorites favoritos saved guardados lista list' },
  { key: 'contact', label: ['Contact', 'Contacto'], eyebrow: ['Speak with us', 'Fale connosco'], path: '/contact', keywords: 'contact quote proposal appointment whatsapp email telefone telephone phone telemovel contacto orcamento proposta preco precos price prices entrega entregas delivery deliveries shipping prazo prazos de lead time garantia garantias warranty guarantee ajuda help montagem assembly devolucao devolucoes returns pagamento payment' },
]

export function matchesQuery(item, query) {
  const terms = normalizeSearchText(`${item.label} ${item.keywords}`).split(' ')
  const words = normalizeSearchText(query).split(' ').filter(Boolean)
  return words.length > 0 && words.every(word => terms.some(term => term.startsWith(word) || term + 's' === word))
}

export const pagesFor = query => PAGE_LINKS.filter(item => matchesQuery(item, query))

// Words of a question about the shop, which a product text can also use for something else.
const QUESTIONS = new Set(normalizeSearchText('showroom horario horarios abertura opening hours morada address samples sample amostras amostra materiais materials cuidados cleaning limpeza limpar maintenance manutencao projects project projetos projeto favourites favorites favoritos telefone telephone phone telemovel preco precos price prices orcamento entrega entregas delivery deliveries shipping prazo prazos garantia garantias warranty guarantee ajuda help montagem assembly devolucao devolucoes returns pagamento payment privacy privacidade cookies').split(' '))
const LINKS = new Set(['de', 'da', 'do', 'a', 'o', 'e', 'the', 'and', 'of', 'after', 'care'])

/** The search is about the shop and not about a piece. */
export function asksTheShop(query) {
  const words = normalizeSearchText(query).split(' ').filter(Boolean)
  return words.some(word => QUESTIONS.has(word)) && words.every(word => QUESTIONS.has(word) || LINKS.has(word))
}
