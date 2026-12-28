'use client'
import { useEffect, useRef, useState } from 'react'
import { go } from '@/gl/transitions/director'
import { WHEEL_LINKS } from '@/components/nav/links'

const SLICE = 360 / WHEEL_LINKS.length
const DEAD_ZONE = 48
const HOLD_MS = 140
const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.isContentEditable || !!target.closest('input, textarea, select'))

const point = (radius: number, degrees: number) => {
  const angle = ((degrees - 90) * Math.PI) / 180
  return `${(radius * Math.cos(angle)).toFixed(1)} ${(radius * Math.sin(angle)).toFixed(1)}`
}
const wedge = (index: number) => {
  const [from, to] = [(index - 0.5) * SLICE + 1.2, (index + 0.5) * SLICE - 1.2]
  return `M${point(74, from)}L${point(196, from)}L${point(196, to)}L${point(74, to)}Z`
}

/** Hold Q, aim, release. The same links are always in the header, so this is only a shortcut. */
export function QuickWheel() {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState<number | null>(null)
  const state = useRef({ open: false, active: null as number | null })

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    const choose = (index: number | null) => {
      state.current.active = index
      setActive(index)
    }
    const close = () => {
      clearTimeout(timer)
      state.current.open = false
      setOpen(false)
      choose(null)
    }
    const down = (event: KeyboardEvent) => {
      if (event.key === 'Escape') return close()
      if (event.code !== 'KeyQ' || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
      if (isTyping(event.target) || document.querySelector('dialog[open]')) return
      clearTimeout(timer)
      timer = setTimeout(() => {
        state.current.open = true
        setOpen(true)
      }, HOLD_MS)
    }
    const up = (event: KeyboardEvent) => {
      if (event.code !== 'KeyQ') return
      const target =
        state.current.open && state.current.active !== null ? WHEEL_LINKS[state.current.active] : undefined
      close()
      if (target) go(target.href)
    }
    const move = (event: PointerEvent) => {
      if (!state.current.open) return
      const x = event.clientX - innerWidth / 2
      const y = event.clientY - innerHeight / 2
      if (Math.hypot(x, y) < DEAD_ZONE) return choose(null)
      const degrees = ((Math.atan2(y, x) * 180) / Math.PI + 450) % 360
      choose(Math.round(degrees / SLICE) % WHEEL_LINKS.length)
    }
    addEventListener('keydown', down)
    addEventListener('keyup', up)
    addEventListener('pointermove', move)
    addEventListener('blur', close)
    return () => {
      clearTimeout(timer)
      removeEventListener('keydown', down)
      removeEventListener('keyup', up)
      removeEventListener('pointermove', move)
      removeEventListener('blur', close)
    }
  }, [])

  if (!open) return null
  return (
    <div
      data-testid="quick-wheel"
      aria-hidden
      className="fixed inset-0 z-(--z-toast) grid place-items-center bg-bg/85"
    >
      <svg viewBox="-200 -200 400 400" className="h-[min(78vh,620px)]">
        {WHEEL_LINKS.map((link, index) => {
          const [x, y] = point(136, index * SLICE).split(' ')
          const on = index === active
          return (
            <g key={link.href} data-active={on || undefined}>
              <path
                d={wedge(index)}
                fill={on ? 'var(--accent)' : 'var(--surface)'}
                stroke="var(--line-strong)"
                strokeWidth="0.8"
              />
              <text
                x={x}
                y={y}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize="13"
                fontWeight="700"
                fill={on ? 'var(--on-accent)' : 'var(--text)'}
              >
                {link.label}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}
