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
export function Hero({ branches, text }: { branches: BranchHours[]; text: string }) {
  const root = useRef<HTMLElement>(null)
  // The text leaves while the camera moves in. Without 3D the chapter is not pinned and the text just stays.
  useChapterFrame('c1', root, (progress, element) => {
    const gone = progress === null ? 0 : smoothstep(0.04, 0.24, progress)
    for (const part of element.querySelectorAll<HTMLElement>('[data-leaves]')) {
      fadeText(part, 1 - gone)
      if (!part.classList.contains('scrim')) part.style.transform = gone ? `translateX(${gone * -48}px)` : ''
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
      <div data-pinned-screen data-spot className="chapter-screen hero">
        <div
          aria-hidden
          data-poster
          className="led-glow absolute inset-0 -z-20 opacity-[calc(0.3*var(--glow))] [background:radial-gradient(620px_circle_at_var(--spot-x,72%)_var(--spot-y,45%),var(--accent),transparent_70%)]"
        />
        <ChapterStill id="c1" />
        <div aria-hidden data-leaves className="scrim" />
        <div className="wrap hero-grid">
          <div data-leaves className="hero-text low caption">
            <h1>
              Enter <br />
              the Core
            </h1>
            <p className="max-w-[34ch] text-[clamp(1.15rem,1.6vw,1.45rem)] leading-snug">{text}</p>
            <div className="action-row">
              <ButtonLink href="/book">Book a station</ButtonLink>
              <ButtonLink href="/tournaments" variant="link">
                Next tournament
              </ButtonLink>
            </div>
            <p className="font-semibold">
              <OpenCount branches={branches} />
            </p>
          </div>
          <div data-room=".hero-text" className="room hero-room">
            <div data-gl-anchor="hero-mark" className="hero-mark mid">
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
