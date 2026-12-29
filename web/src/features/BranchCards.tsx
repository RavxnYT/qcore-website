import { BranchAddress, PhoneNote } from '@/components/site/BranchContact'
import { NearMe } from '@/components/site/NearMe'
import { OpenStatus } from '@/components/site/OpenStatus'
import { ButtonLink } from '@/components/ui/Button'
import { toHours } from '@/data/pick'
import type { Branch } from '@/data/types'
import { whatsappLink } from '@/lib/contact'
import { countWord } from '@/lib/words'
import { chapterById, READY_CHAPTERS } from '@/motion/chapters'
import { BranchCardsMotion } from './BranchCardsMotion'
import { bookingMessage } from './branches'
import { ChapterStill } from './ChapterStill'

/** The lengths in chapters.ts are meant for four branches. */
const PLANNED = 4
const next = READY_CHAPTERS[READY_CHAPTERS.findIndex(({ id }) => id === 'c4') + 1]!

/** C4: one full-screen card per branch, stacking over the last (F03). Without 3D it is a list of the same cards. */
export function BranchCards({ branches }: { branches: Branch[] }) {
  const { desktop, mobile } = chapterById('c4').lengthVh
  const share = branches.length / PLANNED
  const length = { '--length-desktop': desktop * share, '--length-mobile': mobile * share }
  return (
    <section
      id="c4"
      data-chapter="c4"
      data-pinned
      aria-labelledby="branches-title"
      className="chapter-pinned"
      style={length as Record<string, number>}
    >
      <BranchCardsMotion />
      <div data-pinned-screen className="chapter-screen">
        <div className="branch-bar">
          <h2 id="branches-title">
            {countWord(branches.length)} {branches.length === 1 ? 'core' : 'cores'}
          </h2>
          <nav aria-label="Jump to a branch">
            {branches.map(({ slug, shortName }) => (
              <a key={slug} href={`#branch-${slug}`} data-card-link>
                {shortName}
              </a>
            ))}
            <a href={`#${next.id}`} className="branch-skip">
              Skip<span className="sr-only"> the branches</span>
            </a>
          </nav>
        </div>
        <ol>
          {branches.map((branch, i) => (
            <li
              key={branch.slug}
              id={`branch-${branch.slug}`}
              data-stop
              data-card
              data-art={branch.art}
              data-photo={branch.photo ?? undefined}
              className="chapter-stop branch-slot"
            >
              <div data-gl-anchor={`c4-card-${i}`} className="branch-frame">
                <article className="branch-card cut" aria-label={branch.name}>
                  {branch.photo ? (
                    // The 3D scene shows the same file through its own texture, so next/image cannot help here.
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={branch.photo} alt="" loading="lazy" data-photo className="branch-photo" />
                  ) : (
                    <ChapterStill id={`c4-${branch.art}`} />
                  )}
                  {/* data-fit: room above and below a pinned card in rem, see .branch-slot. */}
                  <div data-fit={5.5} className="branch-text low">
                    <h3 tabIndex={-1}>{branch.shortName}</h3>
                    <div className="grid gap-x-10 gap-y-5 lg:grid-cols-[1fr_auto] lg:items-end short:gap-y-1.5">
                      <div className="branch-facts grid justify-items-start gap-1">
                        <OpenStatus branch={toHours(branch)} />
                        <p>
                          <BranchAddress branch={branch} />
                        </p>
                        {branch.coordinates && (
                          <div className="branch-near">
                            <NearMe name={branch.name} coordinates={branch.coordinates} />
                          </div>
                        )}
                      </div>
                      <div className="branch-actions">
                        <ButtonLink
                          href={branch.mapsUrl}
                          variant="secondary"
                          aria-label={`Directions to ${branch.name}`}
                        >
                          Directions
                        </ButtonLink>
                        <ButtonLink
                          href={whatsappLink(branch.phone, bookingMessage(branch))}
                          aria-label={`WhatsApp ${branch.name}`}
                        >
                          WhatsApp
                        </ButtonLink>
                        <ButtonLink
                          href={`/branches/${branch.slug}`}
                          variant="secondary"
                          aria-label={`View branch ${branch.shortName}`}
                        >
                          View branch
                        </ButtonLink>
                        <PhoneNote branch={branch} />
                      </div>
                    </div>
                  </div>
                </article>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
