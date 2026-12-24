/** An address in which the postal code stays on one line. */
export default function StreetAddress({ children }) {
  const [before, code, after] = children.split(/(\d{4}-\d{3})/)
  return <>{before}{code && <span style={{ whiteSpace: 'nowrap' }}>{code}</span>}{after}</>
}
