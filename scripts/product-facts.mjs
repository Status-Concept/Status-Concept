// The sheet the showroom fills in: docs/product-facts.csv. The first columns are written by
// export-missing-product-facts.mjs, the others belong to whoever answers.
export const WRITTEN = ['id', 'nome', 'categoria', 'pagina', 'falta']
export const ANSWERS = ['peca', 'largura_cm', 'profundidade_cm', 'altura_cm', 'altura_assento_cm', 'materiais',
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
