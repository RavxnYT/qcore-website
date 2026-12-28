import { ButtonLink } from '@/components/ui/Button'
import type { RigPart } from '@/data/types'
import { countWord } from '@/lib/words'
import { chapterLength } from '@/motion/chapters'
import { ChapterStill } from './ChapterStill'
import { RigMotion } from './RigMotion'

/**
 * C5: a gaming PC in the dark. It opens, its parts fly out and get their names, then it closes and switches on
 * (F13, F15, F21, F25). Without 3D the names stand around a still picture.
 */
export function Rig({ parts }: { parts: RigPart[] }) {
  return (
    <section
      id="c5"
      data-chapter="c5"
      data-pinned
      aria-labelledby="rig-title"
      className="chapter-pinned"
      style={chapterLength('c5')}
    >
      <RigMotion />
      <div data-pinned-screen className="chapter-screen">
        <div data-stop className="chapter-stop lg:items-center!">
          <ChapterStill id="c5-rig" />
          <div className="wrap pb-9 sm:pb-14 lg:pb-0 short:pb-4">
            <div
              data-gl-anchor="c5-intro"
              className="grid justify-items-start gap-5 lg:max-w-[30vw] short:max-w-[40vw] short:gap-3"
            >
              <h2 id="rig-title" className="rig-title">
                Look inside
              </h2>
              <p className="max-w-[30ch] text-lg">
                {countWord(parts.length)} parts make a gaming PC. Scroll to take one apart.
              </p>
            </div>
          </div>
        </div>

        <div data-stop className="chapter-stop rig-names">
          <div className="rig-picture">
            <ChapterStill id="c5-parts" />
          </div>
          <svg aria-hidden className="rig-lines">
            {parts.map(({ slug }) => (
              <g key={slug} data-line>
                <path pathLength={1} />
                <circle r={3.5} />
              </g>
            ))}
          </svg>
          <ul aria-label="Parts of a gaming PC">
            {parts.map(({ slug, name, spec }) => (
              <li key={slug} data-part={slug}>
                {name}
                {spec && <span>{spec}</span>}
              </li>
            ))}
          </ul>
        </div>

        <div data-stop className="chapter-stop rig-end lg:items-center!">
          <div className="wrap pb-9 sm:pb-14 lg:pb-0 short:pb-4">
            <div
              data-gl-anchor="c5-end"
              className="grid justify-items-start gap-5 lg:max-w-[30vw] short:max-w-[40vw] short:gap-3"
            >
              <h3 className="rig-title">Your turn</h3>
              <p className="max-w-[30ch] text-lg">
                Back in one piece and switched on. All that is missing is you.
              </p>
              <ButtonLink href="/book">Book a station</ButtonLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
