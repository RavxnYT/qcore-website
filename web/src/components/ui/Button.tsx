import type { ComponentProps, ReactNode } from 'react'
import { Chevrons } from '@/components/brand/Logo'
import { TransitionLink } from '@/components/nav/TransitionLink'

const styles = {
  primary: 'btn btn-primary cut',
  secondary: 'btn btn-secondary cut panel [--panel-line:var(--line-strong)]',
  quiet: 'btn btn-quiet',
  /** A way to another page without a box. The chevrons of the logo point there. */
  link: 'btn-link',
}
type Variant = keyof typeof styles
const classes = (variant: Variant, className?: string) => `${styles[variant]} ${className ?? ''}`

export function Button({
  variant = 'primary',
  className,
  ...props
}: ComponentProps<'button'> & { variant?: Variant }) {
  return <button type="button" className={classes(variant, className)} {...props} />
}

type LinkProps = {
  href: string
  variant?: Variant
  className?: string
  children: ReactNode
  'aria-label'?: string
}
export function ButtonLink({ href, variant = 'primary', className, children: label, ...rest }: LinkProps) {
  const children =
    variant === 'link' ? (
      <>
        {label}
        <Chevrons count={2} className="h-[0.72em] text-accent-ink" />
      </>
    ) : (
      label
    )
  const props = {
    className: classes(variant, className),
    'data-magnetic': variant === 'quiet' || variant === 'link' ? undefined : '',
    ...rest,
  }
  if (/^https?:/.test(href))
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
        {children}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    )
  if (href.startsWith('tel:'))
    return (
      <a href={href} {...props}>
        {children}
      </a>
    )
  return (
    <TransitionLink href={href} {...props}>
      {children}
    </TransitionLink>
  )
}
