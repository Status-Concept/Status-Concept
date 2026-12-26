// The sheet the showroom fills in: docs/product-facts.csv. The first columns are written by
// export-missing-product-facts.mjs, the others belong to whoever answers. apply-product-facts.mjs puts the
// measurements and the number of seats on the pages.
export const WRITTEN = ['id', 'nome', 'categoria', 'pagina', 'falta']
export const ANSWERS = ['peca', 'largura_cm', 'profundidade_cm', 'altura_cm', 'altura_assento_cm', 'lugares', 'materiais',
  'descricao_pt', 'descricao_en', 'fonte']

/** Reads a sheet saved by Excel: semicolons, quotes around a cell that has one, a mark at the start. */
export function readSheet(text) {
  const rows = [[]]
  let cell = ''
  let quoted = false
  const source = text.replace(/^\ufeff/, '')
  for (let i = 0; i < source.length; i++) {
    const letter = source[i]
    if (quoted) {
      if (letter !== '"') cell += letter
      else if (source[i + 1] === '"') { cell += '"'; i++ } else quoted = false
    } else if (letter === '"') quoted = true
    else if (letter === ';') { rows.at(-1).push(cell); cell = '' } else if (letter === '\n') {
      rows.at(-1).push(cell.replace(/\r$/, ''))
      cell = ''
      rows.push([])
    } else cell += letter
  }
  if (cell || rows.at(-1).length) rows.at(-1).push(cell)
  const [names, ...lines] = rows.filter(row => row.some(value => value.trim()))
  return (lines || []).map(line => Object.fromEntries(names.map((name, index) => [name.trim(), (line[index] || '').trim()])))
}

const cell = value => /[;"\r\n]/.test(value) ? '"' + value.replaceAll('"', '""') + '"' : value
const columnsOf = rows => [...new Set([...WRITTEN, ...ANSWERS, ...rows.flatMap(Object.keys)])]

/** The mark at the start lets Excel show the accents. */
export function writeSheet(rows) {
  const columns = columnsOf(rows)
  return '\ufeff' + [columns, ...rows.map(row => columns.map(name => row[name] || ''))]
    .map(line => line.map(cell).join(';')).join('\r\n') + '\r\n'
}

const answered = row => Object.entries(row).some(([name, value]) => !WRITTEN.includes(name) && value)

/**
 * The list of what is missing today, with every answer already written. A product can have several lines, one
 * for each piece, and an answered line stays when nothing is missing any more: the answer lives only here.
 */
export function keepAnswers(missing, sheet) {
  const kept = Map.groupBy(sheet.filter(answered), row => row.id)
  const today = missing.flatMap(row => (kept.get(row.id) || [{}]).map(old => ({ ...old, ...row })))
  const ids = new Set(missing.map(row => row.id))
  return [...today, ...[...kept].filter(([id]) => !ids.has(id)).flatMap(([, rows]) => rows.map(row => ({ ...row, falta: '' })))]
}

// The pieces that the homepage and Inspiration show, then the rest: what is asked for most is answered first.
const SHOWN_FIRST = ['oxford-modular-sofa', 'sicily-chaise', 'tahiti-2', 'antalya-daybed', 'local-product-2c87b088d9e8', 'laguna-dining-table', 'laguna-dining-chair',
  'berlin-modular-sofa', 'tokyo-lounge', 'luanda-2', 'gibraltar', 'florida-dining']
const CATEGORIES = ['lounge', 'dining', 'sunlounger', 'tables']
const place = (list, value) => (list.includes(value) ? list.indexOf(value) : list.length)

/** Most useful answers first. Lines of one product stay together, and what is answered goes to the end. */
export const byImportance = rows => rows.map((row, index) => ({ row, index })).sort((a, b) => (
  !a.row.falta.includes('medidas') - !b.row.falta.includes('medidas')
  || place(SHOWN_FIRST, a.row.id) - place(SHOWN_FIRST, b.row.id)
  || place(CATEGORIES, a.row.categoria) - place(CATEGORIES, b.row.categoria)
  || a.index - b.index)).map(({ row }) => row)

// The names a line may have in the column "peca". The page needs them in both languages.
export const PIECES = {
  'Sofá': 'Sofa', 'Sofá de canto': 'Corner sofa', 'Sofá de dois lugares': 'Two-seater sofa', 'Sofá de três lugares': 'Three-seater sofa',
  'Módulo de canto': 'Corner module', 'Módulo central': 'Centre module', 'Módulo terminal': 'End module', 'Chaise longue': 'Chaise longue',
  'Poltrona': 'Armchair', 'Cadeira': 'Chair', 'Cadeira com braços': 'Dining armchair', 'Banco': 'Bench', 'Banco alto': 'Bar stool',
  'Mesa': 'Table', 'Mesa de jantar': 'Dining table', 'Mesa de centro': 'Coffee table', 'Mesa de apoio': 'Side table', 'Mesa alta': 'Bar table',
  'Pufe': 'Pouf', 'Repousa-pés': 'Footstool', 'Espreguiçadeira': 'Sun lounger', 'Cama de exterior': 'Daybed',
}
const pieceName = text => Object.keys(PIECES).find(name => name.toLowerCase() === text.toLowerCase())

/** The ids the sheet may have: those of the products, and of a size of one that is measured on its own. */
export const sheetIds = products => new Set(products.flatMap(({ id, finishes = [] }) => [id, ...finishes.map(({ measuredAs }) => measuredAs).filter(Boolean)]))

const SIDES = { w: 'largura_cm', d: 'profundidade_cm', h: 'altura_cm', sh: 'altura_assento_cm' }

/**
 * What the pages take from the sheet: { id: { dims: [{ piece, ptPiece, w, d, h, sh }], seats } }.
 * Nothing is guessed. `problems` says, in Portuguese, what cannot be used as it is written. An answer whose id is not
 * in `known` would never reach a page, so it is a problem too.
 */
export function factsFromSheet(rows, known) {
  const facts = {}
  const problems = []
  rows.forEach((row, index) => {
    const problem = text => problems.push(`Linha ${index + 2}, ${row.nome || row.id}: ${text}`)
    const sides = Object.entries(SIDES).filter(([, column]) => row[column]).map(([side, column]) => {
      const number = Number(/^\d{1,3}([.,]\d)?$/.test(row[column]) ? row[column].replace(',', '.') : NaN)
      if (!(number > 0)) problem(`"${row[column]}" em ${column} não é uma medida em centímetros. Escreva só o número.`)
      return [side, number + 'cm']
    })
    const piece = row.peca && pieceName(row.peca)
    if (row.peca && !piece) problem(`não conheço a peça "${row.peca}". Nomes possíveis: ${Object.keys(PIECES).join(', ')}.`)
    if (!sides.length && !row.lugares) return
    if (!row.id) { problem('falta o id.'); return }
    if (known && !known.has(row.id)) { problem(`não há nenhuma peça com o id "${row.id}".`); return }
    const fact = facts[row.id] ||= {}
    if (sides.length) {
      fact.dims ||= []
      if (fact.dims.some(other => other.ptPiece === piece || !other.ptPiece)) problem('há outra linha com a mesma peça. Escreva na coluna "peca" o que é cada uma.')
      fact.dims.push({ ...(piece && { piece: PIECES[piece], ptPiece: piece }), ...Object.fromEntries(sides) })
    }
    if (row.lugares) {
      if (!/^[1-9]\d?$/.test(row.lugares)) problem(`"${row.lugares}" em lugares não é um número.`)
      else if (fact.seats && fact.seats !== Number(row.lugares)) problem(`diz ${row.lugares} lugares e outra linha diz ${fact.seats}.`)
      else fact.seats = Number(row.lugares)
    }
  })
  return { facts, problems }
}
