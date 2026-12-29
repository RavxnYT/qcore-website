import type { BracketMatch } from '@/data/types'
import type { BracketKind } from './engine'

export type BracketGroup = {
  name: string | null
  rounds: Array<{ name: string; matches: BracketMatch[] }>
}
const FROM_THE_END = ['Final', 'Semi-finals', 'Quarter-finals']

/**
 * What kind of bracket these matches are, so that it does not have to be saved a second time. Only a double elimination
 * has a third group. In a round robin all rounds are equally long, in a cup the second one is shorter.
 */
export function kindOfMatches(matches: BracketMatch[]): BracketKind {
  if (matches.some(({ group }) => group === 3)) return 'double_elimination'
  const inRound = (round: number) =>
    matches.filter((match) => match.group === 1 && match.round === round).length
  return inRound(2) > 0 && inRound(1) === inRound(2) ? 'round_robin' : 'single_elimination'
}

/** The matches in groups and rounds, with the names that people use for them. */
export function toGroups(matches: BracketMatch[], kind: BracketKind): BracketGroup[] {
  const groups = [...new Set(matches.map(({ group }) => group))].sort()
  return groups.map((group) => {
    const own = matches.filter((match) => match.group === group)
    const rounds = [...new Set(own.map(({ round }) => round))].sort((a, b) => a - b)
    const name =
      kind === 'double_elimination'
        ? (['Upper bracket', 'Lower bracket', 'Grand final'][group - 1] ?? null)
        : kind === 'single_elimination' && group === 2
          ? 'Third place'
          : null
    const isMain = kind === 'single_elimination' && group === 1
    return {
      name,
      rounds: rounds.map((round, i) => ({
        name:
          (isMain && FROM_THE_END[rounds.length - 1 - i]) ||
          (rounds.length === 1 ? (name ?? 'Final') : `Round ${i + 1}`),
        matches: own.filter((match) => match.round === round).sort((a, b) => a.number - b.number),
      })),
    }
  })
}

export type Standing = {
  team: string
  played: number
  won: number
  drawn: number
  lost: number
  points: number
  difference: number
}
/** Table of a round robin: three points for a win, one for a draw. Then the difference of the scores decides. */
export function standings(matches: BracketMatch[]): Standing[] {
  const table = new Map<string, Standing>()
  const row = (team: string) => {
    const line = table.get(team) ?? { team, played: 0, won: 0, drawn: 0, lost: 0, points: 0, difference: 0 }
    table.set(team, line)
    return line
  }
  for (const { a, b, scoreA, scoreB, winner, status } of matches) {
    if (!a || !b) continue
    const sides = [row(a), row(b)]
    if (status !== 'completed') continue
    const gap = (scoreA ?? 0) - (scoreB ?? 0)
    sides.forEach((line, i) => {
      const won = winner === (i ? 'b' : 'a')
      line.played += 1
      line.difference += i ? -gap : gap
      if (!winner) line.drawn += 1
      else if (won) line.won += 1
      else line.lost += 1
      line.points += !winner ? 1 : won ? 3 : 0
    })
  }
  return [...table.values()].sort(
    (a, b) => b.points - a.points || b.difference - a.difference || a.team.localeCompare(b.team),
  )
}

/** The name of the winner, as soon as everything that decides about it has been played. */
export function champion(matches: BracketMatch[], kind: BracketKind): string | null {
  if (!matches.length) return null
  if (kind === 'round_robin') {
    if (matches.some(({ status }) => status !== 'completed')) return null
    const [first, second] = standings(matches)
    // Two teams that are equal in everything: staff have to decide.
    return first && (!second || first.points > second.points || first.difference > second.difference)
      ? first.team
      : null
  }
  const group = kind === 'double_elimination' ? 3 : 1
  const last = matches.filter((match) => match.group === group).sort((a, b) => b.round - a.round)[0]
  return last?.winner ? last[last.winner] : null
}
