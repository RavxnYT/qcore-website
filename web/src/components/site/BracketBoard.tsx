import type { BracketMatch } from '@/data/types'
import type { BracketKind } from '@/lib/bracket/engine'
import { standings, toGroups } from '@/lib/bracket/view'

type Props = {
  matches: BracketMatch[]
  kind: BracketKind
  /** Makes the matches buttons, for the admin panel. */
  onChoose?: (match: BracketMatch) => void
  mayChoose?: (match: BracketMatch) => boolean
}

/** Rounds side by side. On phones they are swiped, and the next one always looks in. */
export function BracketBoard({ matches, kind, onChoose, mayChoose }: Props) {
  return (
    <div className="grid gap-8">
      {kind === 'round_robin' && <Standings matches={matches} />}
      {toGroups(matches, kind).map((group, i) => (
        <section key={i} className="grid gap-3">
          {group.name && <h4 className="bracket-title">{group.name}</h4>}
          <div className="bracket" tabIndex={0} role="region" aria-label={group.name ?? 'Matches'}>
            {group.rounds.map((round, j) => (
              <div key={j} className="bracket-round">
                {round.name !== group.name && <h5>{round.name}</h5>}
                <ol>
                  {round.matches.map((match) => (
                    <li key={match.id}>
                      {onChoose && mayChoose?.(match) ? (
                        <button
                          type="button"
                          className="bracket-match"
                          data-open={match.status !== 'completed' || undefined}
                          aria-label={`${match.a} against ${match.b}, enter result`}
                          onClick={() => onChoose(match)}
                        >
                          <Sides match={match} />
                        </button>
                      ) : (
                        <div className="bracket-match">
                          <Sides match={match} />
                        </div>
                      )}
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

function Sides({ match }: { match: BracketMatch }) {
  const { a, b, scoreA, scoreB, winner, status } = match
  // Only one team and still decided: it did not have to play.
  const free = status === 'completed' && (!a || !b)
  return [
    { side: 'a', team: a, score: scoreA },
    { side: 'b', team: b, score: scoreB },
  ].map(({ side, team, score }) => (
    <span key={side} data-won={winner === side || undefined}>
      <span className="truncate">{team ?? (free ? 'Free place' : 'Open')}</span>
      <b>
        {!free && status === 'completed' ? score : ''}
        {winner === side && !free && <span className="sr-only"> (won)</span>}
      </b>
    </span>
  ))
}

const Standings = ({ matches }: { matches: BracketMatch[] }) => (
  <table className="w-full text-start">
    <caption className="sr-only">Table</caption>
    <thead>
      <tr className="border-b text-muted">
        {['Team', 'Played', 'Won', 'Points'].map((name, i) => (
          <th key={name} scope="col" className={`py-2 font-medium ${i ? 'text-end' : 'text-start'}`}>
            {name}
          </th>
        ))}
      </tr>
    </thead>
    <tbody>
      {standings(matches).map(({ team, played, won, points }) => (
        <tr key={team} className="border-b">
          <th scope="row" className="py-2 text-start font-bold">
            {team}
          </th>
          <td className="text-end">{played}</td>
          <td className="text-end">{won}</td>
          <td className="text-end font-bold">{points}</td>
        </tr>
      ))}
    </tbody>
  </table>
)
