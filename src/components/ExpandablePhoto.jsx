import { useState } from 'react'
import PhotoViewer from './PhotoViewer'

export default function ExpandablePhoto({pt, label, children, fullImage = children}) {
  const [open, setOpen] = useState(false)
  return <>
    <button className="expand-photo" type="button" aria-label={(pt ? 'Ampliar ' : 'Enlarge ') + label} onClick={() => setOpen(true)}>
      {children}
    </button>
    {open && <PhotoViewer pt={pt} label={label} index={0} count={1} onClose={() => setOpen(false)}
      caption={<div className="viewer-name">{label}</div>}>
      {fullImage}
    </PhotoViewer>}
  </>
}
