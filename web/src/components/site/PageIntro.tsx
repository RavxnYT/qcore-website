import type { ReactNode } from 'react'

export const PageIntro = ({ title, children }: { title: string; children?: ReactNode }) => (
  <header className="wrap grid gap-6 pt-28 pb-10 sm:pt-36 sm:pb-12 lg:pt-44">
    <h1>{title}</h1>
    {typeof children === 'string' ? (
      <p className="max-w-[60ch] text-lg text-muted">{children}</p>
    ) : (
      children && <div className="max-w-[60ch] text-lg text-muted">{children}</div>
    )}
  </header>
)
