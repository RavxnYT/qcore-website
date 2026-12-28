import { LOCKUP_VIEWBOX, MARK, TAGLINE_PATH, WORDMARK } from './logo-paths'

type Props = { className?: string; label?: string }
const a11y = (label?: string) => (label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })

export const LogoMark = ({ className, label }: Props) => (
  <svg viewBox={MARK.viewBox} className={className} fill="var(--logo)" {...a11y(label)}>
    <path d={MARK.path} />
  </svg>
)
export const LogoWord = ({ className, label }: Props) => (
  <svg viewBox={WORDMARK.viewBox} className={className} fill="var(--logo)" {...a11y(label)}>
    <path d={WORDMARK.path} />
  </svg>
)
export const LogoFull = ({ className, label }: Props) => (
  <svg viewBox={LOCKUP_VIEWBOX} className={className} fill="var(--logo)" {...a11y(label)}>
    <path d={MARK.path} />
    <path d={WORDMARK.path} />
    <path d={TAGLINE_PATH} />
  </svg>
)

/** The slanted light bars from the storefront sign. They always point where things are going. */
export const Chevrons = ({ count = 4, className }: { count?: number; className?: string }) => (
  <svg
    viewBox={`0 0 ${count * 34 + 14} 60`}
    className={className}
    aria-hidden
    fill="none"
    stroke="currentColor"
    strokeWidth="7"
  >
    {Array.from({ length: count }, (_, i) => (
      <path key={i} d={`M${6 + i * 34} 3 ${22 + i * 34} 30 ${6 + i * 34} 57`} />
    ))}
  </svg>
)
