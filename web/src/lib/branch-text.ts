import type { StationKind } from '@/data/types'

export const STATION_KINDS: readonly StationKind[] = ['pc', 'console', 'billiards', 'vip']
export const STATION_NAMES: Record<StationKind, readonly [one: string, many: string]> = {
  pc: ['PC', 'PCs'],
  console: ['console', 'consoles'],
  billiards: ['billiard table', 'billiard tables'],
  vip: ['VIP room', 'VIP rooms'],
}
/** "24 PCs, 1 console". What a branch does not have is left out. */
export const stationList = (counts: Record<StationKind, number>, kinds = STATION_KINDS) =>
  kinds
    .filter((kind) => counts[kind] > 0)
    .map((kind) => `${counts[kind]} ${STATION_NAMES[kind][counts[kind] === 1 ? 0 : 1]}`)
    .join(', ')
