// The tabs of the panel, in the order they are read, and who opens each one.
export const groups = [
  ['Dia a dia', [
    ['inicio', 'Início', 'admin sales'], ['pedidos', 'Pedidos', 'admin sales'], ['vendas', 'Vendas', 'admin sales'],
    ['clientes', 'Clientes', 'admin sales'], ['entregas', 'Entregas', 'admin sales delivery'],
  ]],
  ['O site', [['pagina-inicial', 'Página inicial', 'admin'], ['fotografias', 'Fotografias', 'admin'], ['produtos', 'Produtos', 'admin']]],
  ['Crescer', [['estatisticas', 'Estatísticas', 'admin sales'], ['marketing', 'Marketing', 'admin']]],
  ['Gerir', [['definicoes', 'Definições', 'admin'], ['equipa', 'Equipa e histórico', 'admin']]],
]
export const sections = groups.flatMap(([, items]) => items)
export const roles = [['admin', 'Administração'], ['sales', 'Vendas'], ['delivery', 'Entregas']]
export const canOpen = (role, key) => (sections.find(([id]) => id === key)?.[2] || '').split(' ').includes(role)
export const firstFor = role => sections.find(([, , who]) => who.split(' ').includes(role))[0]
