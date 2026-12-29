'use client'
import { useRef } from 'react'
import { ButtonLink } from '@/components/ui/Button'
import { smoothstep } from '@/gl/scenes/desk/path'
import { LEAD_UNTIL, SHAPE_PLACES, SHAPE_STOPS } from '@/gl/scenes/shapes/timeline'
import { chapterLength } from '@/motion/chapters'
import { fadeText, stopPlace, usePinnedFocus } from '@/motion/pinned-texts'
import { useChapterFrame } from '@/motion/use-chapter-frame'
import { useStage } from '@/stores/stage'
import { ChapterStill } from './ChapterStill'

const FADE = 0.045

/** C3: the Q becomes a billiard ball, then a crosshair. One text for each half of the lounge. */
type Props = { gameNames: string[]; texts: { sign: string; billiards: string; esports: string } }
export function Shapes({ gameNames, texts }: Props) {
  const root = useRef<HTMLElement>(null)
  useChapterFrame('c3', root, (progress, element) => {
    const lead = element.querySelector<HTMLElement>('[data-lead]')
    if (lead)
      fadeText(
        lead,
        progress === null || !useStage.getState().live
          ? 0
          : 1 - smoothstep(LEAD_UNTIL - FADE, LEAD_UNTIL, progress),
      )
    element.querySelectorAll<HTMLElement>('[data-stop]').forEach((stop, i) => {
      const { from, to } = SHAPE_STOPS[i]!
      const text = stop.querySelector<HTMLElement>('.wrap')!
      const { live } = useStage.getState()
      if (progress === null || live) fadeText(text, 1)
      if (progress === null) return fadeText(stop, 1)
      if (!live) {
        // Without 3D the second still picture fades in over the first (F19, less motion). The first text leaves
        // before the second comes, so that they never stand on top of each other.
        const second = smoothstep(0.5, 0.72, progress)
        fadeText(text, i ? smoothstep(0.64, 0.72, progress) : 1 - smoothstep(0.52, 0.6, progress))
        return fadeText(stop, i ? second : second < 1 ? 1 : 0)
      }
      fadeText(stop, smoothstep(from, from + FADE, progress) * (1 - smoothstep(to - FADE, to, progress)))
    })
  })
  usePinnedFocus('c3', root, stopPlace(SHAPE_PLACES))
  return (
    <section
      ref={root}
      id="c3"
      data-chapter="c3"
      data-pinned
      aria-labelledby="shapes-title"
      className="chapter-pinned chapter-fade"
      style={chapterLength('c3')}
    >
      <h2 id="shapes-title" className="sr-only">
        Billiards and esports
      </h2>
      <div data-pinned-screen className="chapter-screen chapter-stops">
        <div
          data-gl-anchor="c3-shape"
          aria-hidden
          className="absolute top-[max(13svh,5.75rem)] left-1/2 aspect-square h-[min(44svh,100svh-23.5rem)] -translate-x-1/2 lg:top-1/2 lg:h-[min(58svh,42vw)] lg:-translate-y-1/2 short:top-[20svh] short:right-[6vw] short:left-auto short:h-[68svh] short:translate-x-0 short:translate-y-0"
        />
        {/* Beside the Q. Without 3D the chapter starts with the ball. */}
        <div data-lead style={{ opacity: 0 }} className="chapter-stop chapter-lead lg:items-center!">
          <div className="wrap pb-14 lg:pb-0 short:pb-4">
            <div className="grid justify-items-start gap-5 lg:max-w-[24vw] short:max-w-[44vw] short:gap-3">
              <h3 className="shape-title">One sign</h3>
              <p className="text-lg">{texts.sign}</p>
            </div>
          </div>
        </div>
        <div data-stop className="chapter-stop lg:items-center!">
          <ChapterStill id="c3-ball" />
          <div className="wrap pb-14 lg:pb-0 short:pb-4">
            <div className="grid justify-items-start gap-5 lg:max-w-[24vw] short:max-w-[44vw] short:gap-3">
              <h3 className="shape-title">Billiards</h3>
              <p className="text-lg">{texts.billiards}</p>
              <ButtonLink href="/pricing" variant="secondary">
                See table prices
              </ButtonLink>
            </div>
          </div>
        </div>
        <div data-stop className="chapter-stop lg:items-center!">
          <ChapterStill id="c3-crosshair" />
          <div className="wrap pb-14 lg:pb-0 short:pb-4">
            <div className="grid justify-items-start gap-5 lg:ms-auto lg:max-w-[24vw] short:ms-0 short:max-w-[44vw] short:gap-3">
              <h3 className="shape-title">Esports</h3>
              <p className="text-lg">
                {gameNames.join(', ')}. {texts.esports}
              </p>
              <ButtonLink href="/games" variant="secondary">
                See the games
              </ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
