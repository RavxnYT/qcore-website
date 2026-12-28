'use client'
import { useRef } from 'react'
import { ButtonLink } from '@/components/ui/Button'
import { smoothstep } from '@/gl/scenes/desk/path'
import { BREAK_PLACES, BREAK_STOPS } from '@/gl/scenes/break/stops'
import { chapterLength } from '@/motion/chapters'
import { fadeText, stopPlace, usePinnedFocus } from '@/motion/pinned-texts'
import { useChapterFrame } from '@/motion/use-chapter-frame'
import { ChapterStill } from './ChapterStill'

const FADE = 0.035

/** C7: the break. The trails of the balls straighten into the bracket of the next chapter. */
export function Break() {
  const root = useRef<HTMLElement>(null)
  useChapterFrame('c7', root, (progress, element) => {
    element.querySelectorAll<HTMLElement>('[data-stop]').forEach((stop, i) => {
      const { from, to } = BREAK_STOPS[i]!
      fadeText(
        stop,
        progress === null
          ? 1
          : smoothstep(from, from + FADE, progress) * (1 - smoothstep(to - FADE, to, progress)),
      )
    })
  })
  usePinnedFocus('c7', root, stopPlace(BREAK_PLACES))
  return (
    <section
      ref={root}
      id="c7"
      data-chapter="c7"
      data-pinned
      aria-labelledby="break-title"
      className="chapter-pinned"
      style={chapterLength('c7')}
    >
      <div data-pinned-screen className="chapter-screen">
        <div data-stop className="chapter-stop break-start lg:items-center!">
          <div className="wrap relative pb-9 sm:pb-14 lg:pb-0 short:pb-4">
            <ChapterStill id="c7-break" />
            {/* On upright screens the text stands on the cloth. */}
            <div aria-hidden className="break-shade" />
            <div
              data-gl-anchor="c7-intro"
              className="grid justify-items-start gap-5 lg:max-w-[30vw] short:max-w-[40vw] short:gap-3"
            >
              <h2 id="break-title" className="rig-title">
                Your break
              </h2>
              <p className="max-w-[30ch] text-lg text-balance lg:max-w-[21vw] short:max-w-[20ch]">
                Fifteen balls, one shot.<span className="with-3d"> Scroll to take it.</span>
              </p>
            </div>
          </div>
        </div>
        {/* Only with 3D. Without it the drawn bracket of the next chapter follows directly. */}
        <div
          data-stop
          style={{ opacity: 0 }}
          className="chapter-stop chapter-lead break-end lg:items-center!"
        >
          <div className="wrap pb-9 sm:pb-14 lg:pb-0 short:pb-4">
            <div data-gl-anchor="c7-bracket" aria-hidden className="break-box" />
            <div className="grid justify-items-start gap-5 short:gap-3">
              <h3 className="rig-title">Now it&rsquo;s a bracket</h3>
              <p className="max-w-[34ch] text-lg">
                Fifteen lines. Eight teams start on the left, one is left on the right.
              </p>
              <ButtonLink href="/tournaments" variant="secondary">
                See tournaments
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
