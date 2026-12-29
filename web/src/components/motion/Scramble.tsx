'use client'
import { useEffect, useRef } from 'react'
import { withMotion } from '@/lib/motion'
import { testMode } from '@/lib/test-mode'

const SIGNS = '/\\<>[]01'
const LASTS = 800

/** Random characters resolve into the text when it comes into view (F17). Screen readers get the plain text. */
export function Scramble({ text, wrap = false }: { text: string; wrap?: boolean }) {
  const moving = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const element = moving.current
    if (!element || testMode().freeze) return
    return withMotion(() => {
      let frame = 0
      const play = (start: number) => {
        const step = (now: number) => {
          const done = Math.min(1, (now - start) / LASTS)
          const fixed = Math.floor(done * text.length)
          const rest = [...text.slice(fixed)].map((letter) =>
            letter === ' ' ? ' ' : SIGNS[Math.floor(Math.random() * SIGNS.length)],
          )
          // The same piece of text gets new letters. Replacing it would cost a new layout every time.
          element.firstChild!.nodeValue = text.slice(0, fixed) + rest.join('')
          if (done < 1) frame = requestAnimationFrame(step)
        }
        frame = requestAnimationFrame(step)
      }
      const observer = new IntersectionObserver(([entry]) => {
        if (!entry?.isIntersecting) return
        observer.disconnect()
        play(performance.now())
      })
      observer.observe(element)
      return () => {
        observer.disconnect()
        cancelAnimationFrame(frame)
        element.textContent = text
      }
    })
  }, [text])

  return (
    <span className="relative inline-block">
      <span className="sr-only">{text}</span>
      {/* The invisible copy keeps the width fixed while the characters change. */}
      <span aria-hidden className="invisible">
        {text}
      </span>
      <span ref={moving} aria-hidden className={`absolute inset-0 ${wrap ? '' : 'whitespace-nowrap'}`}>
        {text}
      </span>
    </span>
  )
}
