import { ButtonLink } from '@/components/ui/Button'
import { DemoTag } from '@/components/ui/Demo'
import type { Branch, Game, Tournament } from '@/data/types'
import { BracketBoard } from '@/components/site/BracketBoard'
import { champion, kindOfMatches } from '@/lib/bracket/view'
import { whatsappLink } from '@/lib/contact'
import { PrizeBracket } from './bracket'
import { EventDate } from './event-parts'

type Props = { tournament: Tournament; branch: Branch | undefined; game: Game | undefined }

export function TournamentPanel({ tournament, branch, game }: Props) {
  const places = tournament.capacity - tournament.registered
  const kind = kindOfMatches(tournament.matches)
  const winner = champion(tournament.matches, kind)
  const unit = tournament.teamSize > 1 ? 'teams' : 'players'
  const facts = [
    ['Starts', <EventDate key="date" tournament={tournament} />],
    ['Where', branch?.name ?? 'To be announced'],
    ['Format', tournament.format],
    ['Places left', `${places} of ${tournament.capacity} ${unit}`],
  ] as const
  return (
    <article
      className={`grid gap-10 lg:grid-cols-2 lg:items-center ${tournament.discipline === 'billiards' ? '[--ink:var(--lamp-ink)]' : '[--ink:var(--accent-ink)]'}`}
    >
      <div className="grid gap-6">
        <div className="flex flex-wrap items-center gap-3 font-semibold text-(--ink)">
          {game?.name ?? 'Billiards'} {tournament.isDemo && <DemoTag what="Demo event" />}
        </div>
        <h3 className="text-[clamp(2.2rem,4.6vw,4.2rem)]! leading-[0.95]! uppercase">{tournament.title}</h3>
        <dl className="grid grid-cols-2 gap-x-8 gap-y-4">
          {facts.map(([term, value]) => (
            <div key={term}>
              <dt className="text-muted">{term}</dt>
              <dd className="font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
        {branch && tournament.status === 'registration_open' && (
          <div className="action-row">
            <ButtonLink
              href={whatsappLink(
                branch.phone,
                `Hi ${branch.name}, I want to register for ${tournament.title}.`,
              )}
            >
              Register on WhatsApp
            </ButtonLink>
          </div>
        )}
      </div>
      <PrizeBracket tournament={tournament} />
      {tournament.matches.length > 0 && (
        <section className="grid min-w-0 gap-5 lg:col-span-2">
          <h4 className="text-[1.6rem]!">
            {winner ? `Winner: ${winner}` : tournament.status === 'live' ? 'Live bracket' : 'Bracket'}
          </h4>
          <BracketBoard matches={tournament.matches} kind={kind} />
        </section>
      )}
    </article>
  )
}
