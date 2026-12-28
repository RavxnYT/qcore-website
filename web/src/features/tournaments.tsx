import { DrawPaths } from '@/components/motion/DrawPaths'
import { ButtonLink } from '@/components/ui/Button'
import { DemoTag } from '@/components/ui/Demo'
import type { Branch, Game, Tournament } from '@/data/types'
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
  const join = (x: number, top: number, bottom: number) =>
    `M${x} ${top}h40V${(top + bottom) / 2}h44M${x} ${bottom}h40V${(top + bottom) / 2}`
  return (
    <svg
      viewBox="0 0 560 340"
      className="w-full"
      role="img"
      aria-label={`${tournament.isDemo ? 'Demo prize' : 'Prize'} pool ${formatPrice(prizeTotal(tournament))}`}
      fill="none"
    >
      <g stroke="var(--ink)" strokeWidth="3">
        {[20, 63, 106, 149, 192, 235, 278, 321].map((y) => (
          <path key={y} data-draw d={`M2 ${y}h62`} />
        ))}
        {[20, 106, 192, 278].map((y) => (
          <path key={y} data-draw d={join(64, y, y + 43)} />
        ))}
        {[41.5, 213.5].map((y) => (
          <path key={y} data-draw d={join(148, y, y + 86)} />
        ))}
        <path data-draw d={join(232, 84.5, 256.5)} />
      </g>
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
