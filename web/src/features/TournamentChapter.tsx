'use client'
import { useRef } from 'react'
import { ButtonLink } from '@/components/ui/Button'
import { DemoTag } from '@/components/ui/Demo'
import type { Tournament } from '@/data/types'
import { countAt, drainedAt, EVENT_PLACES, EVENT_STOPS } from '@/gl/scenes/trophy/stops'
import { smoothstep } from '@/gl/scenes/desk/path'
import { BRACKET_LINES } from '@/lib/bracket-lines'
import { formatPrice, whatsappLink } from '@/lib/contact'
import { type CurrentEvent, currentEvent, prizeTotal } from '@/lib/event'
import { testMode } from '@/lib/test-mode'
import { useNow } from '@/lib/use-now'
import { chapterLength } from '@/motion/chapters'
import { fadeText, stopPlace, usePinnedFocus } from '@/motion/pinned-texts'
import { useChapterFrame } from '@/motion/use-chapter-frame'
import { useStage } from '@/stores/stage'
import { PrizeBracket } from './bracket'
import { ChapterStill } from './ChapterStill'
import { Countdown, EventDate, Places } from './event-parts'

export type HomeEvent = Tournament & {
  gameName: string
  branch: { name: string; phone: string; mapsUrl: string } | null
}
type Props = { events: HomeEvent[]; contact: { name: string; phone: string } }

const FADE = 0.035
const unitOf = ({ teamSize }: Tournament) => (teamSize > 1 ? 'teams' : 'players')

/** What the chapter shows right now. Before the browser knows the time, it is the saved next tournament. */
function useEvent(events: HomeEvent[]): CurrentEvent<HomeEvent> {
  const now = useNow()
  const first = events[0]
  if (!now)
    return first
      ? { kind: 'upcoming', tournament: first, start: Date.parse(first.startsAt) }
      : { kind: 'none', tournament: null, start: null }
  const { event } = testMode()
  if (event === 'none') return { kind: 'none', tournament: null, start: null }
  if (event === 'live' && first) return { kind: 'live', tournament: first, start: now.getTime() }
  return currentEvent(events, now.getTime())
}

/** C8: the next tournament with its countdown, then the trophy and the prizes (F11, F15, F35). */
export function TournamentChapter({ events, contact }: Props) {
  const root = useRef<HTMLElement>(null)
  const event = useEvent(events)
  const { kind, tournament } = event

  useChapterFrame('c8', root, (progress, element) => {
    const { live } = useStage.getState()
    element.querySelectorAll<HTMLElement>('[data-stop]').forEach((stop, i) => {
      const { from, to } = EVENT_STOPS[i]!
      fadeText(
        stop,
        progress === null
          ? 1
          : smoothstep(from, from + FADE, progress) * (1 - smoothstep(to - FADE, to, progress)),
      )
    })
    // The lines run out toward the prize, round by round. They belong to this chapter as long as it holds them.
    if (element.dataset.lines)
      element.querySelectorAll<SVGPathElement>('[data-bracket] path').forEach((line, i) => {
        line.style.strokeDashoffset = String(-drainedAt(progress ?? 0, BRACKET_LINES[i]!.round))
      })
    const count = progress === null || !live ? 1 : countAt(progress)
    element.querySelectorAll<HTMLElement>('[data-count]').forEach((number) => {
      const text = formatPrice(Math.round((Number(number.dataset.count) * count) / 100) * 100)
      if (number.textContent !== text) number.textContent = text
    })
  })
  usePinnedFocus('c8', root, stopPlace(EVENT_PLACES))

  const lamp = tournament?.discipline === 'billiards'
  const isOpen = tournament?.status === 'registration_open'
  const register =
    tournament?.branch && isOpen
      ? {
          href: whatsappLink(
            tournament.branch.phone,
            `Hi ${tournament.branch.name}, I want to register for ${tournament.title}.`,
          ),
          label: 'Register on WhatsApp',
        }
      : null
  const notify = {
    href: whatsappLink(
      contact.phone,
      `Hi ${contact.name}, please tell me when the next tournament is planned.`,
    ),
    label: 'Tell me first',
  }
  const visit = tournament?.branch && { href: tournament.branch.mapsUrl, label: 'Come and watch' }
  const action = kind === 'none' ? notify : kind === 'live' ? visit : register

  return (
    <section
      ref={root}
      id="c8"
      data-chapter="c8"
      data-pinned
      data-event={kind}
      aria-labelledby="event-title"
      className={`chapter-pinned ${lamp ? '[--ink:var(--lamp-ink)]' : '[--ink:var(--accent-ink)]'}`}
      style={chapterLength('c8')}
    >
      <div data-pinned-screen className="chapter-screen">
        <div data-stop className="chapter-stop event-now lg:items-center! short:items-center!">
          <div data-fit={0} className="wrap event-grid">
            <div className="event-text event-poster">
              <div className="event-head">
                <h2 id="event-title" className="event-kicker">
                  {kind === 'live' && <span aria-hidden className="live-dot" />}
                  {kind === 'live' ? 'Live now' : kind === 'none' ? 'Tournaments' : 'Next tournament'}
                </h2>
                <h3 className="event-name">{tournament ? tournament.title : 'No date yet'}</h3>
                {tournament && (
                  <p className="flex flex-wrap items-center gap-3 text-lg font-semibold">
                    {tournament.gameName} {tournament.isDemo && <DemoTag what="Demo event" />}
                  </p>
                )}
              </div>
              {kind === 'upcoming' && <Countdown until={event.start} />}
              <div className="event-foot low caption">
                {tournament ? (
                  <>
                    <dl className="event-facts">
                      {(
                        [
                          [
                            kind === 'live' ? 'Started' : 'Starts',
                            <EventDate key="date" tournament={tournament} />,
                          ],
                          ['Where', tournament.branch?.name ?? 'To be announced'],
                          ['Format', tournament.format],
                          ['Size', `${tournament.capacity} ${unitOf(tournament)}`],
                        ] as const
                      ).map(([term, value]) => (
                        <div key={term}>
                          <dt>{term}</dt>
                          <dd>{value}</dd>
                        </div>
                      ))}
                    </dl>
                  </>
                ) : (
                  <p className="max-w-[36ch] text-lg">
                    No tournament is planned at the moment. Send us a message and you hear about the next one
                    first.
                  </p>
                )}
                <div className="action-row">
                  {action && <ButtonLink href={action.href}>{action.label}</ButtonLink>}
                  <ButtonLink href="/tournaments" variant="link">
                    All tournaments
                  </ButtonLink>
                </div>
              </div>
            </div>
            <PrizeBracket tournament={tournament} anchor className="event-bracket" />
          </div>
        </div>

        <div data-stop className="chapter-stop event-prizes lg:items-center!">
          <div className="wrap event-grid">
            <div data-room=".prize-text" className="room event-cup">
              <div data-gl-anchor="c8-trophy" className="size-full">
                <ChapterStill id="c8-trophy" />
              </div>
            </div>
            <div className="event-text prize-text low caption">
              <h3 className="event-name">{tournament ? 'The prizes' : 'The next cup'}</h3>
              {tournament ? (
                <>
                  <p className="flex flex-wrap items-end gap-x-4 gap-y-1">
                    <span className="sr-only">Prize pool: {formatPrice(prizeTotal(tournament))}</span>
                    <span aria-hidden className="prize-total" data-count={prizeTotal(tournament)}>
                      {formatPrice(prizeTotal(tournament))}
                    </span>
                    <span className="pb-1.5 text-muted">prize pool {tournament.isDemo && <DemoTag />}</span>
                  </p>
                  <ol className="prize-list">
                    {tournament.prizes.map(({ place, amountCents }) => (
                      <li key={place}>
                        <span className="text-muted">{place}</span>
                        <span className="sr-only">{formatPrice(amountCents)}</span>
                        <b aria-hidden data-count={amountCents}>
                          {formatPrice(amountCents)}
                        </b>
                      </li>
                    ))}
                  </ol>
                  {kind === 'upcoming' && isOpen && (
                    <Places
                      taken={tournament.registered}
                      all={tournament.capacity}
                      unit={unitOf(tournament)}
                    />
                  )}
                </>
              ) : (
                <p className="max-w-[34ch] text-lg">
                  Teams and single players are welcome. Ask us for the date.
                </p>
              )}
              {action && (
                <div className="action-row">
                  <ButtonLink href={action.href}>{action.label}</ButtonLink>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
