/** The width a kitchen module takes against the wall, or nothing when the supplier does not say it. */
export function kitchenWidth({ width, worktopOnly }, pt) {
  if (!width) return ''
  const size = `${pt ? String(width).replace('.', ',') : width} cm`
  return worktopOnly ? `${pt ? 'Bancada' : 'Worktop'} ${size}` : `${pt ? 'Largura' : 'Width'} ${size}`
}
