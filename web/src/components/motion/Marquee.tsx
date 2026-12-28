'use client'
import { useRef, type ReactNode } from 'react'
import { scrollState } from '@/motion/scroll-state'
import { useScrollEffect } from '@/motion/use-scroll-effect'

/** A moving line that leans with scroll speed (F18). */
export function Marquee({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null)
  useScrollEffect(root, ({ onFrame }, element) => {
    let lean = 0
    let shown = 0
    const stop = onFrame((_, delta) => {
      const wanted = Math.min(14, Math.max(-14, scrollState.velocity * -5))
      lean += (wanted - lean) * (1 - Math.exp(-delta * 8))
      const next = Math.round(lean * 10) / 10
      if (next !== shown) element.style.transform = `skewX(${(shown = next)}deg)`
    })
    return () => {
      stop()
      element.style.transform = ''
    }
  })
  return (
    <div className="overflow-hidden" aria-hidden>
      <div ref={root}>
        <div className="marquee-track">
          <div className="flex shrink-0">{children}</div>
          <div className="flex shrink-0">{children}</div>
        </div>
      </div>
    </div>
  )
}
