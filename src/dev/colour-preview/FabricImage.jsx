import { useId } from 'react'
import { fabricDisplay } from './fabricDisplay'

// Retain the normal image as a fallback and for native loading, zoom and alt text.
// Both studio references are local. Only the light/dark difference is a fabric
// surface. All finishes use the same underlying view to avoid moving the frame.
export default function FabricImage({ view, ...props }) {
  const id = 'textile-' + useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const display = view?.referenceOnly ? null : fabricDisplay(view?.model, view?.colour)
  const [red, green, blue] = display?.curves || []
  return <>
    <img {...props} style={display ? { filter: `url(#${id})` } : undefined} />
    {display && <svg aria-hidden="true" focusable="false" width="0" height="0" style={{ position: 'absolute', pointerEvents: 'none' }}>
      <defs>
        <filter id={id} colorInterpolationFilters="sRGB" x="0%" y="0%" width="100%" height="100%">
          <feImage href={display.neutral} preserveAspectRatio="xMidYMid meet" result="base" />
          <feImage href={display.light} preserveAspectRatio="xMidYMid meet" result="light" />
          {/* Compare exposure in one channel. Suppress isolated compression
              noise before thresholding, and protect warm timber separately. */}
          {/* For near-black cloth the dark photo gives better separation
              along the seams and under the armrests than the mid-grey one. */}
          <feColorMatrix in={view.colour.name === 'Sooty' ? 'SourceGraphic' : 'base'} type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 1 0 0 0" result="darkness" />
          <feColorMatrix in="light" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 1 0 0 0" result="lightness" />
          <feComposite in="lightness" in2="darkness" operator="arithmetic" k2="4" k3="-4" k4="-0.16" />
          <feGaussianBlur stdDeviation="0.7" />
          <feComponentTransfer result="difference">
            <feFuncA type="linear" slope="3.15" intercept="-0.29" />
          </feComponentTransfer>
          <feColorMatrix in="base" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -16 0 16 0 1.65" result="neutral" />
          <feComposite in="difference" in2="neutral" operator="in" result="coverage" />
          <feColorMatrix in="base" type="saturate" values="0" />
          <feComponentTransfer result="cloth">
            <feFuncR type="table" tableValues={red} />
            <feFuncG type="table" tableValues={green} />
            <feFuncB type="table" tableValues={blue} />
          </feComponentTransfer>
          {/* Average the fine grain inside the upholstery. Keep the approved
              colour on flat areas and restore sharp piping and seam edges. */}
          <feGaussianBlur in="cloth" stdDeviation="0.88" edgeMode="duplicate" result="smooth" />
          {/* Measure contrast across several pixels. A single bright thread
              should never be mistaken for piping or the edge of a cushion. */}
          <feGaussianBlur in="smooth" stdDeviation="1.8" edgeMode="duplicate" />
          <feBlend in2="smooth" mode="difference" />
          <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 20 0 0 -0.39" result="edge" />
          <feComposite in="cloth" in2="smooth" operator="arithmetic" k2="0.23" k3="0.77" result="matte" />
          <feComposite in="cloth" in2="edge" operator="in" />
          <feComposite in2="matte" operator="over" />
          <feComposite in2="coverage" operator="in" />
          <feComposite in2="base" operator="over" />
          <feComposite in2="light" operator="in" />
          <feComposite in2="SourceGraphic" operator="over" />
        </filter>
      </defs>
    </svg>}
  </>
}
