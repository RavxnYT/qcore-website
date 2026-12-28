'use client'
import { useRef } from 'react'
import { MARK } from '@/components/brand/logo-paths'
import { OpenCount } from '@/components/site/OpenStatus'
import { ButtonLink } from '@/components/ui/Button'
import { smoothstep } from '@/gl/scenes/desk/path'
import { chapterLength } from '@/motion/chapters'
import { fadeText, usePinnedFocus } from '@/motion/pinned-texts'
import { useChapterFrame } from '@/motion/use-chapter-frame'
import { ChapterStill } from './ChapterStill'
import type { BranchHours } from '@/data/pick'

/**
 * The opening. While the 3D engine loads, the logo draws itself with the real loading progress (C0). The text
 * and buttons are there from the first moment. The finished drawing stays when 3D is late or off.
 */
export function Hero({ branches }: { branches: BranchHours[] }) {
  const root = useRef<HTMLElement>(null)
  // The text leaves while the camera moves in. Without 3D the chapter is not pinned and the text just stays.
  useChapterFrame('c1', root, (progress, element) => {
    const gone = progress === null ? 0 : smoothstep(0.04, 0.24, progress)
    for (const part of element.querySelectorAll<HTMLElement>('[data-leaves]')) {
      fadeText(part, 1 - gone)
      if (!part.classList.contains('scrim')) part.style.translate = gone ? `${gone * -48}px 0` : ''
    }
  })
  usePinnedFocus('c1', root, () => 0)
  return (
    <section
      ref={root}
      id="c1"
      data-chapter="c1"
      data-pinned
      className="chapter-pinned"
      style={chapterLength('c1')}
    >
      <div
        data-pinned-screen
        data-spot
        className="chapter-screen flex items-center pt-20 pb-[calc(1.5rem+var(--bar-room))] lg:pb-24 short:pt-16 short:pb-[calc(0.75rem+var(--bar-room))]"
      >
        {/* The hexagon floor is only visible where the light falls. */}
        <div
          aria-hidden
          data-poster
          className="hex-grid absolute inset-0 -z-10 opacity-70 [mask-image:radial-gradient(420px_circle_at_var(--spot-x,72%)_var(--spot-y,45%),#000,transparent)] [filter:var(--hex-filter)]"
        />
        <div
          aria-hidden
          data-poster
          className="led-glow absolute inset-0 -z-20 opacity-[calc(0.3*var(--glow))] [background:radial-gradient(620px_circle_at_var(--spot-x,72%)_var(--spot-y,45%),var(--accent),transparent_70%)]"
        />
        <ChapterStill id="c1" />
        <div aria-hidden data-leaves className="scrim" />
        <div className="wrap grid items-center gap-7 lg:grid-cols-[1.25fr_1fr] lg:gap-10 short:grid-cols-[1.25fr_1fr] short:gap-6">
          <div data-leaves className="order-2 grid gap-5 lg:order-1 lg:gap-7 short:order-1 short:gap-3">
            <h1 className="short:text-[3rem]!">
              Enter <br />
              the Core
            </h1>
            <p className="max-w-[34ch] text-[clamp(1.15rem,1.6vw,1.45rem)] leading-snug">
              Esports and billiards. Four lounges across Keserwan.
            </p>
            <div className="action-row">
              <ButtonLink href="/book">Book a station</ButtonLink>
              <ButtonLink href="/tournaments" variant="secondary">
                Next tournament
              </ButtonLink>
            </div>
            <p className="font-semibold text-accent-ink">
              <OpenCount branches={branches} />
            </p>
          </div>
          <div
            data-gl-anchor="hero-mark"
            className="relative order-1 mx-auto aspect-[669/819] h-[28svh] lg:order-2 lg:h-[58svh] short:order-2 short:h-[62svh] [@media(max-height:620px)_and_(max-width:36rem)]:h-[20svh]"
          >
            <svg
              data-mark
              data-poster
              viewBox="207 -8 669 819"
              aria-hidden
              className="size-full overflow-visible"
            >
              <path data-fill d={MARK.path} fill="var(--logo)" />
              <path
                data-outline
                d={MARK.path}
                pathLength={1}
                fill="none"
                stroke="var(--logo)"
                strokeWidth="5"
              />
            </svg>
            <div aria-hidden className="boot-bars">
              {Array.from({ length: 8 }, (_, i) => (
                <i key={i} style={{ '--bar': i } as React.CSSProperties} />
              ))}
            </div>
          </div>
        </div>
        <p
          aria-hidden
          data-leaves
          className="absolute inset-x-0 bottom-7 hidden text-center text-muted [@media(pointer:fine)]:xl:block"
        >
          Hold <kbd className="mx-1 border px-2 py-0.5 font-sans font-bold text-text">Q</kbd> for the quick
          menu
        </p>
      </div>
    </section>
  )
}
