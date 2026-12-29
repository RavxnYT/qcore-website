'use client'
import { useEffect, useRef, useState } from 'react'
import { READY_CHAPTERS as sections } from '@/motion/chapters'
import { scrollState } from '@/motion/scroll-state'
import { Scramble } from '@/components/motion/Scramble'

const two = (value: number) => String(value).padStart(2, '0')

/** Chapter name, minimap and counter, kept inside the right margin so they never cover content. Phones get a progress line. */
export function Hud() {
  const [active, setActive] = useState(0)
  const progress = useRef<HTMLSpanElement>(null)
  const name = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    let frame = 0
    let current = 0
    const update = () => {
      frame = 0
      const middle = innerHeight / 2
      const y = scrollY
      // The scroll engine knows where every chapter is. Asking the page in every frame would cost a new layout.
      const index =
        scrollState.chapters.length === sections.length
          ? sections.findLastIndex(
              ({ id }) =>
                (scrollState.chapters.find((span) => span.id === id)?.top ?? Infinity) <= y + middle,
            )
          : sections.findLastIndex(
              ({ id }) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= middle,
            )
      const next = Math.max(0, index)
      if (next !== current) setActive((current = next))
      name.current?.toggleAttribute('data-shown', y > 80)
      const length = scrollState.length || document.documentElement.scrollHeight - innerHeight
      const done = Math.min(1, y / Math.max(1, length))
      progress.current?.style.setProperty('transform', `scaleX(${done})`)
    }
    const request = () => (frame ||= requestAnimationFrame(update))
    request()
    addEventListener('scroll', request, { passive: true })
    addEventListener('resize', request)
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener('scroll', request)
      removeEventListener('resize', request)
    }
  }, [])

  // The page behind the canvas takes the chapter colour too, for visitors without 3D (F20).
  useEffect(() => {
    const root = document.documentElement
    const { night, day } = sections[active]!.background
    root.style.setProperty('--chapter-night', night)
    root.style.setProperty('--chapter-day', day)
    return () => {
      root.style.removeProperty('--chapter-night')
      root.style.removeProperty('--chapter-day')
    }
  }, [active])

  const label = sections[active]?.hudLabel ?? ''
  return (
    <>
      <span
        ref={progress}
        aria-hidden
        className="fixed inset-x-0 top-0 z-(--z-toast) h-0.5 origin-left scale-x-0 bg-accent-ink lg:hidden"
      />
      {/* Phones and tablets: the name stands in the free middle of the floating header (plan 4.7). */}
      <span ref={name} aria-hidden data-hud-name className="hud hud-name xl:hidden">
        {label}
      </span>
      <nav
        aria-label="Sections of this page"
        className="hud fixed top-1/2 right-3 z-(--z-hud) hidden -translate-y-1/2 justify-items-end gap-4 xl:grid"
      >
        <span aria-hidden className="[writing-mode:vertical-rl]">
          <Scramble key={label} text={label} />
        </span>
        <ul>
          {sections.map((section, index) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                aria-current={index === active ? 'true' : undefined}
                className="group flex h-7 w-6 items-center justify-end"
              >
                <span className="me-2 hidden bg-bg px-2 py-1 whitespace-nowrap group-hover:block group-focus-visible:block">
                  {section.hudLabel}
                </span>
                <span
                  aria-hidden
                  className="h-0.5 w-3 shrink-0 bg-line-strong transition-[width] group-aria-[current]:w-6 group-aria-[current]:bg-accent-ink"
                />
                <span className="sr-only">{section.hudLabel}</span>
              </a>
            </li>
          ))}
        </ul>
        <span aria-hidden className="grid justify-items-end leading-tight">
          <b className="text-sm">{two(active + 1)}</b>
          <span className="text-muted">{two(sections.length)}</span>
        </span>
      </nav>
    </>
  )
}
