'use client'
import { useRef } from 'react'
import { LogoMark } from '@/components/brand/Logo'
import { ButtonLink } from '@/components/ui/Button'
import { smoothstep } from '@/gl/scenes/desk/path'
import { EXIT_PLACES, EXIT_STOPS } from '@/gl/scenes/exit/stops'
import { chapterLength } from '@/motion/chapters'
import { fadeText, stopPlace, usePinnedFocus } from '@/motion/pinned-texts'
import { useChapterFrame } from '@/motion/use-chapter-frame'
import { ChapterStill } from './ChapterStill'

const FADE = 0.05

/** C11: through the giant Q, back to the desk of the beginning, now in the light that the visitor has chosen. */
export function Exit({ text }: { text: string }) {
  const root = useRef<HTMLElement>(null)
  useChapterFrame('c11', root, (progress, element) => {
    element.querySelectorAll<HTMLElement>('[data-stop]').forEach((stop, i) => {
      const { from, to } = EXIT_STOPS[i]!
      fadeText(
        stop,
        progress === null
          ? 1
          : smoothstep(from, from + FADE, progress) * (1 - smoothstep(to - FADE, to, progress)),
      )
    })
  })
  usePinnedFocus('c11', root, stopPlace(EXIT_PLACES))
  return (
    <section
      ref={root}
      id="c11"
      data-chapter="c11"
      data-pinned
      aria-labelledby="exit-title"
      className="chapter-pinned"
      style={chapterLength('c11')}
    >
      <div data-pinned-screen className="chapter-screen">
        <div data-room=".exit-last" className="room exit-desk" aria-hidden>
          <div data-gl-anchor="exit-desk" className="size-full" />
        </div>
        {/* Only with 3D. */}
        <div data-stop className="chapter-stop chapter-lead lg:items-center!">
          <div data-room=".exit-first" className="room exit-mark" aria-hidden>
            <div data-gl-anchor="exit-mark" className="size-full">
              <div data-poster className="mid grid size-full place-items-center">
                <LogoMark className="h-full" />
              </div>
            </div>
          </div>
          <div className="wrap low caption">
            <div className="exit-first grid justify-items-start gap-4 lg:max-w-[34vw] short:max-w-[42vw] short:gap-3">
              <p className="rig-title font-extrabold [font-stretch:118%]">Back outside</p>
              <p className="max-w-[28ch] text-lg text-balance">{text}</p>
            </div>
          </div>
        </div>
        <div data-stop className="chapter-stop lg:items-center!">
          <ChapterStill id="c11-desk" />
          <div className="wrap low caption relative">
            {/* On upright screens the text stands on the desk. */}
            <div aria-hidden className="break-shade" />
            <div className="exit-last grid justify-items-start gap-4 lg:max-w-[34vw] short:max-w-[43vw] short:gap-3">
              <h2 id="exit-title" className="rig-title">
                See you inside
              </h2>
              <p className="max-w-[34ch] text-lg">Pick a branch and a time. We answer on WhatsApp.</p>
              <div className="action-row max-sm:w-full">
                <ButtonLink href="/book">Book a station</ButtonLink>
                <ButtonLink href="/branches" variant="link">
                  Find a branch
                </ButtonLink>
              </div>
              {/* The light strip is the upper edge of the footer, right below this chapter. */}
              <p className="with-3d exit-hint max-w-[34ch]">
                Drag the strip below, and this desk takes your colour.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
