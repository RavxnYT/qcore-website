import { describe, expect, it } from 'vitest'
import type { BracketMatch } from '@/data/types'
import { drawBracket, reportResult, toLines, type BracketState } from './engine'
import { champion, kindOfMatches, standings, toGroups } from './view'

const view = (state: BracketState): BracketMatch[] =>
  toLines(state).map((line) => ({
    id: line.engine_match_id,
    group: line.group_no,
    round: line.round,
    number: line.number,
    a: line.team_a,
    b: line.team_b,
    scoreA: line.score_a,
    scoreB: line.score_b,
    winner: line.winner === null ? null : line.winner === line.team_a ? 'a' : 'b',
    status: line.status,
  }))
async function play(state: BracketState) {
  for (;;) {
    const next = toLines(state).find(({ status }) => status === 'ready')
    if (!next) return state
    const first = next.team_a! < next.team_b!
    state = await reportResult(state, next.engine_match_id, first ? 3 : 0, first ? 0 : 3)
  }
}
const NAMES = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H']

describe('what people see of a bracket', () => {
  it('rounds have the names that everybody knows', async () => {
    const single = toGroups(view(await drawBracket('single_elimination', NAMES, true)), 'single_elimination')
    expect(single[0]!.rounds.map(({ name }) => name)).toEqual(['Quarter-finals', 'Semi-finals', 'Final'])
    expect(single[1]).toMatchObject({ name: 'Third place', rounds: [{ name: 'Third place' }] })
    const double = toGroups(view(await drawBracket('double_elimination', NAMES)), 'double_elimination')
    expect(double.map(({ name }) => name)).toEqual(['Upper bracket', 'Lower bracket', 'Grand final'])
    expect(double[1]!.rounds.map(({ name }) => name)).toEqual(['Round 1', 'Round 2', 'Round 3', 'Round 4'])
  })
  it('knows the kind from the matches alone, in every size', async () => {
    for (const kind of ['single_elimination', 'double_elimination', 'round_robin'] as const)
      for (let count = 3; count <= 20; count++) {
        const teams = Array.from({ length: count }, (_, i) => `team ${i}`)
        expect(kindOfMatches(view(await drawBracket(kind, teams, true))), `${kind} ${count}`).toBe(kind)
      }
    expect(kindOfMatches(view(await drawBracket('single_elimination', ['A', 'B'])))).toBe(
      'single_elimination',
    )
  })
  it('names a winner only at the end', async () => {
    for (const kind of ['single_elimination', 'double_elimination', 'round_robin'] as const) {
      const start = await drawBracket(kind, NAMES.slice(0, 5))
      expect(champion(view(start), kind)).toBeNull()
      expect(champion(view(await play(start)), kind), kind).toBe('A')
    }
  })
  it('counts the table of a round robin', async () => {
    const state = await play(await drawBracket('round_robin', NAMES.slice(0, 3)))
    expect(standings(view(state)).map(({ team, points, difference }) => [team, points, difference])).toEqual([
      ['A', 6, 6],
      ['B', 3, 0],
      ['C', 0, -6],
    ])
  })
})
