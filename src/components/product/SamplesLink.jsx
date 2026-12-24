import LocalizedLink from '../LocalizedLink'

/** From a choice of finishes to the form, asking to see their samples. Nothing for a piece that is no longer sold. */
export default function SamplesLink({ to, pt }) {
  return to && <LocalizedLink className="finish-action samples-link" to={to} data-no-translate>
    {pt ? 'Ver as amostras no showroom' : 'See the samples in the showroom'} <span aria-hidden="true">→</span>
  </LocalizedLink>
}
