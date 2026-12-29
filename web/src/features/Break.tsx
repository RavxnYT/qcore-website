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
          <div className="wrap low caption relative">
            <ChapterStill id="c7-break" />
            {/* On upright screens the text stands on the cloth. */}
            <div aria-hidden className="break-shade" />
            <div
              data-gl-anchor="c7-intro"
              className="grid justify-items-start gap-4 lg:max-w-[30vw] short:max-w-[40vw] short:gap-3"
            >
              <h2 id="break-title" className="rig-title">
                Your break
              </h2>
              <p className="max-w-[30ch] text-lg text-balance lg:max-w-[21vw] short:max-w-[20ch]">
                <span className="with-3d">Scroll to shoot.</span>
                <span className="without-3d">Fifteen balls and one good hit.</span>
              </p>
            </div>
          </div>
        </div>
        <div data-room=".break-text" className="room break-room overflow-hidden" aria-hidden>
          <div className="wrap">
            <div data-gl-anchor="c7-bracket" className="break-box" />
          </div>
        </div>
        {/* Only with 3D. Without it the drawn bracket of the next chapter follows directly. */}
        <div
          data-stop
          style={{ opacity: 0 }}
          className="chapter-stop chapter-lead break-end lg:items-center!"
        >
          <div className="wrap low caption">
            <div className="break-text grid justify-items-start gap-4 short:gap-3">
              <h3 className="rig-title">Now it&rsquo;s a bracket</h3>
              <p className="max-w-[34ch] text-lg">Eight teams, seven matches, one winner.</p>
              <ButtonLink href="/tournaments" variant="link">
                See tournaments
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
