'use client'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useLayoutEffect, useRef } from 'react'
import { Chevrons } from '@/components/brand/Logo'
import { arrive, setRouter, useTransition } from '@/gl/transitions/director'
import { testMode } from '@/lib/test-mode'

type Engine = typeof import('@/motion/engine')
let engine: Engine | null = null

/** Starts the scroll clock once and handles every page change: entrance, scroll position and keyboard focus. */
export function PageRuntime() {
  const router = useRouter()
  const pathname = usePathname()
  const shown = useRef(pathname)

  useEffect(() => setRouter((href) => router.push(href)), [router])

  useEffect(() => {
    let stop = () => {}
    let cancelled = false
    let observer: ResizeObserver | undefined
    void import('@/motion/engine').then((loaded) => {
      if (cancelled) return
      engine = loaded
      stop = loaded.startScroll()
      const element = document.getElementById('page')
      let timer: ReturnType<typeof setTimeout>
      let height = 0
      // Images, fonts and opened sections change the page height, which moves every chapter.
      observer = new ResizeObserver(([entry]) => {
        const next = Math.round(entry?.contentRect.height ?? 0)
        if (Math.abs(next - height) < 2) return
        height = next
        clearTimeout(timer)
        timer = setTimeout(loaded.refresh, 120)
      })
      if (element) observer.observe(element)
      const { chapter, progress } = testMode()
      const section = chapter && document.querySelector<HTMLElement>(`[data-chapter="${chapter}"]`)
      void document.fonts.ready.then(() => {
        loaded.refresh()
        if (section) loaded.jumpToChapter(section, progress)
        document.documentElement.dataset.scroll = 'ready'
      })
    })
    return () => {
      cancelled = true
      observer?.disconnect()
      stop()
    }
  }, [])

  useLayoutEffect(() => {
    if (shown.current === pathname) return
    shown.current = pathname
    const throughLink = arrive(pathname)
    if (throughLink) {
      const hash = location.hash.slice(1)
      const section = hash ? document.getElementById(hash) : null
      const top = section ? section.getBoundingClientRect().top + window.scrollY : 0
      if (engine) engine.jumpTo(top)
      else window.scrollTo(0, top)
      // Screen readers and keyboard users continue at the new heading.
      const heading = document.querySelector<HTMLElement>('main h1')
      heading?.setAttribute('tabindex', '-1')
      heading?.focus({ preventScroll: true })
    }
    // Next restores the old scroll position itself after Back, so only measure again.
    requestAnimationFrame(() => engine?.refresh())
  }, [pathname])

  return <SlowNotice />
}

function SlowNotice() {
  const slow = useTransition((state) => state.slow)
  return (
    <div role="status" className="pointer-events-none fixed inset-0 z-(--z-hud) grid place-items-center">
      {slow && (
        <span className="grid justify-items-center gap-4 font-semibold">
          <Chevrons count={4} className="march h-14 text-accent-ink" />
          Loading
        </span>
      )}
    </div>
  )
}
