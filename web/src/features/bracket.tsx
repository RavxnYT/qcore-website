import { DrawPaths } from '@/components/motion/DrawPaths'
import type { Tournament } from '@/data/types'
import { BRACKET_BOX, BRACKET_LINES, BRACKET_STROKE } from '@/lib/bracket-lines'
import { formatPrice } from '@/lib/contact'
import { prizeTotal } from '@/lib/event'

type Props = {
  tournament: Tournament | null
  /** The one bracket in which the lines of light from C7 land, see motion/bracket-lines.ts. */
  anchor?: boolean
  className?: string
}
/** Empty bracket lines leading to the prize. Real live brackets come in step M8. */
export function PrizeBracket({ tournament, anchor, className }: Props) {
  const prize = tournament && formatPrice(prizeTotal(tournament))
  return (
    <DrawPaths className={className}>
      <svg
        viewBox={`0 0 ${BRACKET_BOX.width} ${BRACKET_BOX.height}`}
        data-gl-anchor={anchor ? 'c8-bracket' : undefined}
        data-ink={tournament?.discipline === 'billiards' ? 'lamp' : undefined}
        className="w-full"
        role="img"
        aria-label={
          tournament ? `${tournament.isDemo ? 'Demo prize' : 'Prize'} pool ${prize}` : 'An empty bracket'
        }
        fill="none"
      >
        <g data-bracket stroke="var(--ink)" strokeWidth={BRACKET_STROKE}>
          {BRACKET_LINES.map(({ points }) => (
            <path key={points.join()} data-draw d={`M${points.map((point) => point.join(' ')).join('L')}`} />
          ))}
        </g>
        {tournament && (
          <g textAnchor="middle" fill="var(--text)" fontFamily="var(--font-archivo)">
            <text x="440" y="180" fontSize="62" fontWeight="800">
              {prize}
            </text>
            <text x="440" y="212" fontSize="17" fill="var(--text-muted)">
              {tournament.isDemo ? 'prize pool (demo)' : 'prize pool'}
            </text>
          </g>
        )}
      </svg>
    </DrawPaths>
  )
}
