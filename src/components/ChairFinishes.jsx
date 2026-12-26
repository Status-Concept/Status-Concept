import { finishName } from '../data/finishNames'

const defaultFields = ['frame', 'rope', 'cushion']

export default function ChairFinishes({ fields = defaultFields, options, selected, photographed = selected, pt, onChange }) {
  const labels = pt
    ? { frame: 'Estrutura', rope: 'Corda', cushion: 'Almofada', top: 'Tampo', armrests: 'Braços', end: 'Módulo', colour: 'Cor', size: 'Tamanho' }
    : { frame: 'Frame', rope: 'Rope', cushion: 'Cushion', top: 'Top', armrests: 'Armrests', end: 'End', colour: 'Colour', size: 'Size' }
  const label = name => pt ? ({ Right: 'Direito', Left: 'Esquerdo', Single: 'Individual', Double: 'Dupla' }[name] || finishName(name, true)) : name
  return <div className="chair-finishes">
    {fields.map((field, index) => {
      const earlier = fields.slice(0, index)
      const allowed = options.filter(option => earlier.every(key => selected[key] === option[key]))
      const names = [...new Set(allowed.map(option => option[field]))]
      const choose = event => {
        const matches = allowed.filter(option => option[field] === event.target.value)
        // Keep subsequent choices whenever the archive contains that combination.
        const match = fields.slice(index + 1).reduce((remaining, key) => {
          const same = remaining.filter(option => option[key] === selected[key])
          return same.length ? same : remaining
        }, matches)[0]
        onChange('finish', match.key)
      }
      return <label key={field}>{labels[field]}
        <select aria-label={labels[field]} value={selected[field]} disabled={names.length === 1} onChange={choose}>
          {names.map(name => <option key={name} value={name}>{label(name)}</option>)}
        </select>
      </label>
    })}
    <span className="photographed-finish" role="status">{photographed.captions[pt ? 1 : 0]}</span>
  </div>
}
