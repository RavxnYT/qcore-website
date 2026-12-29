'use client'
import { useRef, useState } from 'react'
import { Scramble } from '@/components/motion/Scramble'
import { ButtonLink } from '@/components/ui/Button'
import { smoothstep } from '@/gl/scenes/desk/path'
import { STOP_PLACES, STOPS } from '@/gl/scenes/lounge/plan'
import { chapterLength } from '@/motion/chapters'
import { fadeText, stopPlace, usePinnedFocus } from '@/motion/pinned-texts'
import { useChapterFrame } from '@/motion/use-chapter-frame'
import { ChapterStill } from './ChapterStill'

const CAPTIONS = [
  {
    still: 'c2-entrance',
    title: 'Come in',
    text: 'PCs on one side, billiard tables on the other.',
    link: { href: '/branches', label: 'Find your branch' },
  },
  {
    still: 'c2-pcs',
    title: 'The PC room',
    text: 'Play alone, or take a whole row with your team.',
    link: { href: '/games', label: 'See the games' },
  },
  {
    still: 'c2-billiards',
    title: 'The tables',
    text: 'Play a few racks before your match, after it, or instead of it.',
    link: { href: '/pricing', label: 'See prices' },
  },
] as const
/** Share of the chapter in which a caption fades in or out. */
const FADE = 0.045

/** C2: the walk through the lounge. Three captions follow the camera. Without 3D they are three pictures with text. */
export function Arrival() {
  const root = useRef<HTMLElement>(null)
  const [current, setCurrent] = useState(0)
  const shownStop = useRef(0)

  useChapterFrame('c2', root, (progress, element) => {
    // While the section slides in or out, the button would float in the middle of the picture.
    const skip = element.querySelector<HTMLElement>('.skip-chapter')
    if (skip)
      fadeText(
        skip,
        progress === null ? 1 : smoothstep(0, 0.012, progress) * (1 - smoothstep(0.97, 1, progress)),
      )
    let active = -1
    element.querySelectorAll<HTMLElement>('[data-stop]').forEach((stop, i) => {
      const { from, to } = STOPS[i]!
      const shown =
        progress === null
          ? 1
          : smoothstep(from, from + FADE, progress) * (1 - smoothstep(to - FADE, to, progress))
      fadeText(stop, shown)
      if (shown > 0) active = i
    })
    if (active >= 0 && active !== shownStop.current) setCurrent((shownStop.current = active))
  })

  usePinnedFocus('c2', root, (target) =>
    target.matches('.skip-chapter') ? 0.03 : stopPlace(STOP_PLACES)(target),
  )

  return (
    <section
      ref={root}
      id="c2"
      data-chapter="c2"
      data-pinned
      aria-labelledby="lounge-title"
      className="chapter-pinned"
      style={chapterLength('c2')}
    >
      <h2 id="lounge-title" className="sr-only">
        Inside the lounge
      </h2>
      <div data-pinned-screen className="chapter-screen chapter-stops">
        <ChapterStill id={CAPTIONS[current]!.still} gapOnly />
        {CAPTIONS.map(({ still, title, text, link }, i) => (
          <div key={still} data-stop className="chapter-stop">
            <ChapterStill id={still} />
            {/* data-fit: the text alone decides whether it fits, not the shade behind it. */}
            <div data-fit={0} className="low caption relative w-full pt-40 lg:pb-20! short:pt-20">
              <div aria-hidden className="caption-shade" />
              <div className="wrap grid justify-items-start gap-4 short:gap-3">
                <h3 className="lounge-title">
                  <Scramble key={current === i ? 'shown' : 'waiting'} text={title} wrap />
                </h3>
                <p className="max-w-[36ch] text-lg">{text}</p>
                <ButtonLink href={link.href} variant="link">
                  {link.label}
                </ButtonLink>
              </div>
            </div>
          </div>
        ))}
        <a href="#c3" className="skip-chapter btn-link">
          Skip
          <span className="sr-only"> the tour of the lounge</span>
        </a>
      </div>
    </section>
  )
}
