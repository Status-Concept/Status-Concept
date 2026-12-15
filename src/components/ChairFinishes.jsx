const fields = ['frame', 'rope', 'cushion']

export default function ChairFinishes({ options, selected, pt, onChange }) {
  const labels = pt ? ['Estrutura','Corda','Almofada'] : ['Frame','Rope','Cushion']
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
      return <label key={field}>{labels[index]}
        <select aria-label={labels[index]} value={selected[field]} disabled={names.length === 1} onChange={choose}>
          {names.map(name => <option key={name}>{name}</option>)}
        </select>
      </label>
    })}
    <span className="photographed-finish" role="status">{selected.captions[pt ? 1 : 0]}</span>
  </div>
}
