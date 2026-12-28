import { DrawPaths } from '@/components/motion/DrawPaths'
import { ButtonLink } from '@/components/ui/Button'
import { DemoTag } from '@/components/ui/Demo'
import type { Branch, Game, Tournament } from '@/data/types'
import { BRACKET_BOX, BRACKET_LINES, BRACKET_STROKE } from '@/lib/bracket-lines'
import { formatBeirut } from '@/lib/beirut'
import { formatPrice, whatsappLink } from '@/lib/contact'

type Props = { tournament: Tournament; branch: Branch | undefined; game: Game | undefined }
export const prizeTotal = (tournament: Tournament) =>
  tournament.prizes.reduce((sum, prize) => sum + prize.amountCents, 0)

export function TournamentPanel({ tournament, branch, game }: Props) {
  const places = tournament.capacity - tournament.registered
  const unit = tournament.teamSize > 1 ? 'teams' : 'players'
  const facts = [
    ['Starts', formatBeirut(tournament.startsAt)],
    ['Where', branch?.name ?? 'To be announced'],
    ['Format', tournament.format],
    ['Places left', `${places} of ${tournament.capacity} ${unit}`],
  ]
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
        {branch && (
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
      <DrawPaths>
        <PrizeBracket tournament={tournament} />
      </DrawPaths>
    </article>
  )
}

/** Empty bracket lines leading to the prize. Real live brackets come in step M8. */
function PrizeBracket({ tournament }: { tournament: Tournament }) {
  return (
    <svg
      viewBox={`0 0 ${BRACKET_BOX.width} ${BRACKET_BOX.height}`}
      data-gl-anchor="c8-bracket"
      data-ink={tournament.discipline === 'billiards' ? 'lamp' : undefined}
      className="w-full"
      role="img"
      aria-label={`${tournament.isDemo ? 'Demo prize' : 'Prize'} pool ${formatPrice(prizeTotal(tournament))}`}
      fill="none"
    >
      <BracketDrawing />
      <g textAnchor="middle" fill="var(--text)" fontFamily="var(--font-archivo)">
        <text x="440" y="180" fontSize="62" fontWeight="800">
          {formatPrice(prizeTotal(tournament))}
        </text>
        <text x="440" y="212" fontSize="17" fill="var(--text-muted)">
          {tournament.isDemo ? 'prize pool (demo)' : 'prize pool'}
        </text>
      </g>
    </svg>
  )
}

/** The lines alone, in the units of BRACKET_BOX. */
export const BracketDrawing = () => (
  <g data-bracket stroke="var(--ink)" strokeWidth={BRACKET_STROKE}>
    {BRACKET_LINES.map(({ points }) => (
      <path key={points.join()} data-draw d={`M${points.map((point) => point.join(' ')).join('L')}`} />
    ))}
  </g>
)
