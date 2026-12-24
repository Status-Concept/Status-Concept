/** Addresses in which every postal code stays on one line. */
export default function StreetAddress({ children }) {
  return children.split(/(\d{4}-\d{3})/).map((text, index) => (index % 2 ? <span key={index} style={{ whiteSpace: 'nowrap' }}>{text}</span> : text))
}
