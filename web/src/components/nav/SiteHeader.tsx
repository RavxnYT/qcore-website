'use client'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { LogoMark, LogoWord } from '@/components/brand/Logo'
import { LightingControls } from '@/components/site/LightingControls'
import { OpenStatus } from '@/components/site/OpenStatus'
import { ButtonLink } from '@/components/ui/Button'
import type { BranchHours } from '@/data/pick'
import { scrollState } from '@/motion/scroll-state'
import { MAIN_LINKS } from './links'
import { TransitionLink } from './TransitionLink'

/** Full bar, then a floating pill after scrolling, then a full-screen menu (F07). */
export function SiteHeader({ branches }: { branches: BranchHours[] }) {
  const [compact, setCompact] = useState(false)
  const top = useRef<HTMLDivElement>(null)
  const pathname = usePathname()
  const menu = useRef<HTMLDialogElement>(null)
  const current = (href: string) => (pathname.startsWith(href) ? 'page' : undefined)

  useEffect(() => menu.current?.close(), [pathname])
  // The browser tells when the first strip of the page has left the screen. Asking it while scrolling costs time.
  useEffect(() => {
    const watch = new IntersectionObserver((entries) => setCompact(!entries.at(-1)!.isIntersecting))
    watch.observe(top.current!)
    return () => watch.disconnect()
  }, [])
  const openMenu = () => {
    menu.current?.showModal()
    // The menu hides the 3D canvas completely once it has slid in, so drawing can pause.
    setTimeout(() => (scrollState.covered = menu.current?.open === true), 550)
  }

  return (
    <>
      <div ref={top} aria-hidden className="absolute top-0 left-0 h-20 w-px" />
      <header className="fixed inset-x-0 top-0 z-(--z-header)">
        <div
          data-compact={compact}
          className="site-bar cut relative isolate mx-auto flex h-16 items-center gap-3 sm:gap-6"
        >
          <TransitionLink href="/" className="flex min-h-11 items-center gap-2.5" aria-label="Qcore home">
            <LogoMark className="h-9 w-auto" />
            <span className="bar-word block overflow-hidden">
              <LogoWord className="h-7 w-auto max-w-none" />
            </span>
          </TransitionLink>
          <nav aria-label="Main" className="bar-links ms-auto hidden gap-8 font-semibold lg:flex">
            {MAIN_LINKS.map((link) => (
              <TransitionLink
                key={link.href}
                href={link.href}
                aria-current={current(link.href)}
                className="py-2 hover:text-accent-ink aria-[current]:text-accent-ink"
              >
                {link.label}
              </TransitionLink>
            ))}
          </nav>
          <div className="ms-auto flex items-center gap-2 lg:ms-0">
            <ButtonLink href="/book" className="min-h-11! px-4! py-2! sm:px-5!">
              Book
            </ButtonLink>
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={openMenu}
              className="grid size-11 place-items-center hover:text-accent-ink"
              aria-label="Open menu"
            >
              <svg viewBox="0 0 24 24" className="size-6" stroke="currentColor" strokeWidth="2.5" aria-hidden>
                <path d="M3 7h18M7 12h14M11 17h10" />
              </svg>
            </button>
          </div>
        </div>

        <dialog
          ref={menu}
          className="menu"
          aria-label="Menu"
          onClick={(event) => {
            // Any link closes the menu, also one to the page that is already open (BUG-018).
            if (event.target instanceof Element && event.target.closest('a')) menu.current?.close()
          }}
          onClose={() => (scrollState.covered = false)}
        >
          <div className="wrap flex min-h-full flex-col gap-10 py-3 pb-10">
            <div className="flex h-12 items-center justify-between">
              <LogoMark className="h-9 w-auto" />
              <button type="button" onClick={() => menu.current?.close()} className="btn btn-quiet">
                Close
              </button>
            </div>
            <div className="grid flex-1 content-start gap-12 lg:grid-cols-[1.5fr_1fr] lg:content-center">
              <nav
                aria-label="Menu"
                className="grid content-start gap-2 text-[clamp(1.7rem,min(8.2vw,1rem+4.5vw),5rem)] leading-none font-extrabold uppercase [font-stretch:118%]"
              >
                {[...MAIN_LINKS, { href: '/book', label: 'Book a station' }].map((link) => (
                  <TransitionLink
                    key={link.href}
                    href={link.href}
                    aria-current={current(link.href)}
                    className="w-fit py-1.5 hover:text-accent-ink aria-[current]:text-accent-ink"
                  >
                    {link.label}
                  </TransitionLink>
                ))}
              </nav>
              <div className="grid content-start gap-10">
                <ul className="grid gap-2">
                  {branches.map((branch) => (
                    <li
                      key={branch.slug}
                      className="flex flex-wrap items-center justify-between gap-x-6 border-b pb-1"
                    >
                      <TransitionLink
                        href={`/branches/${branch.slug}`}
                        className="inline-flex min-h-11 min-w-11 items-center font-semibold hover:text-accent-ink"
                      >
                        {branch.shortName}
                      </TransitionLink>
                      <OpenStatus branch={branch} />
                    </li>
                  ))}
                </ul>
                <LightingControls />
              </div>
            </div>
          </div>
        </dialog>
      </header>
    </>
  )
}
