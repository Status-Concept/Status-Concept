const Icon = ({ children }) => <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>

export const Turn = () => <Icon><path d="M16 10a6 6 0 1 1-2-4.5M14.4 2.4v3.3h-3.3" /></Icon>
export const Mirror = () => <Icon><path d="M10 3v14M7 6L3 14h4zM13 6l4 8h-4z" /></Icon>
export const Copy = () => <Icon><path d="M7.5 7.5h9v9h-9zM12.5 7.5v-4h-9v9h4" /></Icon>
export const Bin = () => <Icon><path d="M4 5.5h12M8 5.5V3.5h4v2M5.5 5.5l.7 11h7.6l.7-11M8.6 8.5v5M11.4 8.5v5" /></Icon>
export const Undo = () => <Icon><path d="M7 4L3.5 7.5 7 11M3.5 7.5H12a4.25 4.25 0 0 1 0 8.5H8" /></Icon>
export const Look = () => <Icon><path d="M9 3.5a5.5 5.5 0 1 1 0 11 5.5 5.5 0 0 1 0-11zM13 13l4 4" /></Icon>
export const Heart = () => <Icon><path d="M10 16.5S3.5 12.8 3.5 8A3.5 3.5 0 0 1 10 6.2 3.5 3.5 0 0 1 16.5 8C16.5 12.8 10 16.5 10 16.5z" /></Icon>
export const Ruler = () => <Icon><path d="M2.5 7h15v6h-15zM6 7v2.6M10 7v3.4M14 7v2.6" /></Icon>
export const Grip = () => <Icon><path d="M10 2v16M2 10h16M7.5 4.5L10 2l2.5 2.5M7.5 15.5L10 18l2.5-2.5M4.5 7.5L2 10l2.5 2.5M15.5 7.5L18 10l-2.5 2.5" /></Icon>
