import { describe, expect, it } from 'vitest'
import {
  BRACKET_KINDS,
  type BracketState,
  drawBracket,
  FEWEST,
  kindOf,
  reopenMatch,
  reportResult,
  toLines,
} from './engine'

const teams = (count: number) => Array.from({ length: count }, (_, i) => `team-${i + 1}`)
const playable = (state: BracketState) => toLines(state).filter(({ status }) => status === 'ready')
/** Better teams win every match, unless told otherwise. The state goes through JSON each time, like in the database. */
async function playAll(start: BracketState, wins = (a: string, b: string) => rank(a) < rank(b)) {
  let state = start
  let played = 0
  for (let next = playable(state); next.length; next = playable(state)) {
    const { engine_match_id, team_a, team_b } = next[0]!
    const first = wins(team_a!, team_b!)
    state = JSON.parse(
      JSON.stringify(await reportResult(state, engine_match_id, first ? 2 : 1, first ? 1 : 2)),
    ) as BracketState
    if (++played > 3000) throw new Error('This bracket never ends')
  }
  return { state, played }
}
const rank = (team: string) => Number(team.split('-')[1])
const losses = (state: BracketState) => {
  const lost = new Map<string, number>()
  for (const { team_a, team_b, winner } of toLines(state)) {
    if (!team_a || !team_b || !winner) continue
    const loser = winner === team_a ? team_b : team_a
    lost.set(loser, (lost.get(loser) ?? 0) + 1)
  }
  return lost
}

describe('bracket engine (M8-01)', () => {
  it.each(BRACKET_KINDS)(
    '%s works from the smallest size to 64 teams, also with free places',
    async (kind) => {
      const sizes =
        kind === 'round_robin' ? [3, 4, 5, 8, 11] : [3, 4, 5, 6, 7, 8, 9, 13, 16, 17, 24, 32, 33, 48, 63, 64]
      for (const count of sizes.filter((size) => size >= FEWEST[kind])) {
        const { state, played } = await playAll(await drawBracket(kind, teams(count)))
        expect(
          toLines(state).every(({ status }) => status === 'completed'),
          `${count} teams`,
        ).toBe(true)
        const lost = losses(state)
        // Everybody except the winner is out: after one defeat, or after two.
        if (kind === 'single_elimination') {
          expect(played).toBe(count - 1)
          expect([...lost.values()].every((number) => number === 1)).toBe(true)
          expect(lost.size).toBe(count - 1)
        } else if (kind === 'double_elimination') {
          expect(played).toBe(2 * count - 2)
          expect([...lost.values()].filter((number) => number !== 2)).toEqual([])
          expect(lost.size).toBe(count - 1)
        } else expect(played).toBe((count * (count - 1)) / 2)
        expect(lost.has('team-1')).toBe(false)
      }
    },
  )
  it('the strongest teams meet as late as possible, and get the free places', async () => {
    const lines = toLines(await drawBracket('single_elimination', teams(6)))
    const free = lines.filter((line) => line.round === 1 && (!line.team_a || !line.team_b))
    expect(free.map(({ winner }) => winner).sort()).toEqual(['team-1', 'team-2'])
    const { state } = await playAll(await drawBracket('single_elimination', teams(16)))
    const final = toLines(state).find(({ round }) => round === 4)!
    expect([final.team_a, final.team_b].sort()).toEqual(['team-1', 'team-2'])
  })
  it('two teams play one match, and there can be a match for the third place', async () => {
    expect(toLines(await drawBracket('single_elimination', teams(2)))).toHaveLength(1)
    const { state } = await playAll(await drawBracket('single_elimination', teams(8), true))
    const third = toLines(state).filter(({ group_no }) => group_no === 2)
    expect(third).toHaveLength(1)
    expect(third[0]).toMatchObject({ winner: 'team-3', status: 'completed' })
  })
  it('a result can be corrected and taken back, until the next match has been played', async () => {
    const start = await drawBracket('single_elimination', teams(4))
    const [first, second] = playable(start)
    let state = await reportResult(start, first!.engine_match_id, 2, 0)
    // The state before is not touched.
    expect(playable(start)).toHaveLength(2)
    state = await reportResult(state, first!.engine_match_id, 0, 2)
    expect(toLines(state).find(({ round }) => round === 2)!.team_a).toBe(first!.team_b)
    state = await reopenMatch(state, first!.engine_match_id)
    expect(playable(state)).toHaveLength(2)
    expect(toLines(state).find(({ round }) => round === 2)).toMatchObject({ team_a: null, team_b: null })
    state = await reportResult(state, first!.engine_match_id, 2, 0)
    state = await reportResult(state, second!.engine_match_id, 2, 0)
    state = await reportResult(state, playable(state)[0]!.engine_match_id, 2, 0)
    await expect(reopenMatch(state, first!.engine_match_id)).rejects.toThrow(
      'A later match has a result already',
    )
    await expect(reportResult(state, first!.engine_match_id, 0, 2)).rejects.toThrow('A later match')
  })
  it('refuses what makes no sense, in words for people', async () => {
    await expect(drawBracket('double_elimination', teams(2))).rejects.toThrow('at least 3 teams')
    await expect(drawBracket('single_elimination', teams(65))).rejects.toThrow('More than 64')
    const state = await drawBracket('single_elimination', teams(4))
    await expect(reportResult(state, playable(state)[0]!.engine_match_id, 1, 1)).rejects.toThrow('has to win')
    const final = toLines(state).find(({ round }) => round === 2)!
    await expect(reportResult(state, final.engine_match_id, 1, 0)).rejects.toThrow('not known yet')
    await expect(reportResult(state, 999, 1, 0)).rejects.toThrow('does not exist')
    const league = await drawBracket('round_robin', teams(3))
    const draw = await reportResult(league, playable(league)[0]!.engine_match_id, 1, 1)
    expect(toLines(draw)[0]).toMatchObject({ score_a: 1, score_b: 1, winner: null, status: 'completed' })
  })
  it('finds the kind in the words of the format', () => {
    expect(
      ['Single elimination', 'Double elimination, race to 5', 'Round robin', 'Best of 3'].map(kindOf),
    ).toEqual(['single_elimination', 'double_elimination', 'round_robin', 'single_elimination'])
  })
})
