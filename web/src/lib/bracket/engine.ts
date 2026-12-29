import { InMemoryDatabase } from 'brackets-memory-db'
import { BracketsManager } from 'brackets-manager'
import type { Database, Group, Match, Participant, Round } from 'brackets-model'

/**
 * Draws brackets and moves winners on (plan 9.4). The rules come from brackets-manager. This file only keeps its state
 * together, so that it can be saved as one piece: every function takes a state and returns a new one.
 */
export const BRACKET_KINDS = ['single_elimination', 'double_elimination', 'round_robin'] as const
export type BracketKind = (typeof BRACKET_KINDS)[number]
export type BracketState = { kind: BracketKind; data: Database }

/** A line of the table `matches`: what everybody can read. */
export type MatchLine = {
  engine_match_id: number
  stage: number
  group_no: number
  round: number
  number: number
  team_a: string | null
  team_b: string | null
  score_a: number | null
  score_b: number | null
  winner: string | null
  status: 'locked' | 'waiting' | 'ready' | 'running' | 'completed'
}
/** For people. Everything else that goes wrong is a mistake in the program. */
export class BracketError extends Error {}

const STATUS = ['locked', 'waiting', 'ready', 'running', 'completed', 'completed', 'completed'] as const
const READY = 2
const STAGE = 0
export const FEWEST: Record<BracketKind, number> = {
  single_elimination: 2,
  double_elimination: 3,
  round_robin: 3,
}

async function open(state?: BracketState) {
  const storage = new InMemoryDatabase()
  const manager = new BracketsManager(storage)
  // The engine changes what it gets. A copy keeps the old state as it was.
  if (state) await manager.import(structuredClone(state.data))
  return manager
}

/** Teams in the order of their strength. If their number does not fit, the first ones do not play in round one. */
export async function drawBracket(
  kind: BracketKind,
  teams: readonly string[],
  thirdPlace = false,
): Promise<BracketState> {
  if (teams.length < FEWEST[kind]) throw new BracketError(`This format needs at least ${FEWEST[kind]} teams.`)
  if (teams.length > 64) throw new BracketError('More than 64 teams do not fit into one bracket.')
  const manager = await open()
  const cup = kind !== 'round_robin'
  const size = cup ? Math.max(4, 2 ** Math.ceil(Math.log2(teams.length))) : teams.length
  // Two teams play one match. A bracket for four would only add empty places.
  const places = kind === 'single_elimination' && teams.length === 2 ? 2 : size
  await manager.create.stage({
    tournamentId: 0,
    name: 'Bracket',
    type: kind,
    // The names of the engine are our ids, so no name can be there twice.
    seeding: [...teams, ...Array<null>(places - teams.length).fill(null)],
    settings: cup
      ? {
          size: places,
          seedOrdering: ['inner_outer'],
          consolationFinal: kind === 'single_elimination' && thirdPlace && teams.length > 3,
          grandFinal: 'simple',
        }
      : { groupCount: 1, roundRobinMode: 'simple' },
  })
  return { kind, data: await manager.export() }
}

const find = (state: BracketState, id: number) => {
  const match = (state.data.match as Match[]).find((line) => line.id === id)
  if (!match) throw new BracketError('This match does not exist any more. Reload the page.')
  return match
}
/** The engine says no when a later match has been played already. */
const later = new BracketError('A later match has a result already. Take that one back first.')

export async function reportResult(
  state: BracketState,
  id: number,
  scoreA: number,
  scoreB: number,
): Promise<BracketState> {
  const match = find(state, id)
  if (!match.opponent1?.id && match.opponent1?.id !== 0)
    throw new BracketError('The teams of this match are not known yet.')
  if (!match.opponent2?.id && match.opponent2?.id !== 0)
    throw new BracketError('The teams of this match are not known yet.')
  const draw = scoreA === scoreB
  if (draw && state.kind !== 'round_robin') throw new BracketError('One team has to win here.')
  const manager = await open(state)
  try {
    await manager.update.match({
      id,
      opponent1: { score: scoreA, result: draw ? 'draw' : scoreA > scoreB ? 'win' : 'loss' },
      opponent2: { score: scoreB, result: draw ? 'draw' : scoreB > scoreA ? 'win' : 'loss' },
    })
  } catch (error) {
    if (/locked/i.test((error as Error).message)) throw later
    throw error
  }
  return { ...state, data: await manager.export() }
}

/** Takes a result back. */
export async function reopenMatch(state: BracketState, id: number): Promise<BracketState> {
  find(state, id)
  const manager = await open(state)
  try {
    await manager.reset.matchResults(id)
  } catch (error) {
    if (/locked/i.test((error as Error).message)) throw later
    throw error
  }
  const next = { ...state, data: await manager.export() }
  // The engine keeps the old score and calls the match running. For people it has not been played.
  const match = find(next, id)
  delete match.opponent1?.score
  delete match.opponent2?.score
  match.status = READY
  return next
}

/** The matches as lines for the database. Places that stay empty on both sides are left out. */
export function toLines({ data }: BracketState): MatchLine[] {
  const teams = new Map((data.participant as Participant[]).map(({ id, name }) => [id, name]))
  const number = <T extends { id: unknown; number: number }>(list: T[], id: unknown) =>
    list.find((entry) => entry.id === id)?.number ?? 1
  return (data.match as Match[])
    .filter(({ opponent1, opponent2 }) => opponent1 || opponent2)
    .map((match) => {
      const { opponent1: a, opponent2: b } = match
      const teamA = a?.id == null ? null : (teams.get(a.id) ?? null)
      const teamB = b?.id == null ? null : (teams.get(b.id) ?? null)
      // null instead of an opponent is a place that stays empty. The other team is through without playing.
      const free = !a || !b
      const winner = free ? (teamA ?? teamB) : a.result === 'win' ? teamA : b.result === 'win' ? teamB : null
      return {
        engine_match_id: match.id as number,
        stage: STAGE + 1,
        group_no: number(data.group as Group[], match.group_id),
        round: number(data.round as Round[], match.round_id),
        number: match.number,
        team_a: teamA,
        team_b: teamB,
        score_a: a?.score ?? null,
        score_b: b?.score ?? null,
        winner,
        status: free ? (winner ? 'completed' : 'waiting') : STATUS[match.status],
      }
    })
}

/** The kind of bracket that belongs to the format that somebody typed in. */
export const kindOf = (format: string): BracketKind =>
  /double/i.test(format)
    ? 'double_elimination'
    : /round.?robin|league|group/i.test(format)
      ? 'round_robin'
      : 'single_elimination'
