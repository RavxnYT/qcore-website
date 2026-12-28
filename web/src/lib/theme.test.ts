import { describe, expect, it } from 'vitest'
import { beirutTheme, BOOT_SCRIPT, resolveTheme, type ThemeChoice } from './theme'

type Page = { path?: string; search?: string; seen?: boolean; reduced?: boolean }
function boot(
  stored: Record<string, string>,
  now: Date,
  { path = '/', search = '', seen = false, reduced = false }: Page = {},
) {
  const props: Record<string, string> = {}
  const root = {
    dataset: {} as Record<string, string>,
    props,
    style: { setProperty: (key: string, value: string) => void (props[key] = value) },
    timers: [] as Array<{ run: () => void; after: number }>,
  }
  const FakeDate = class extends Date {
    constructor() {
      super(now.getTime())
    }
  }
  new Function(
    'document',
    'localStorage',
    'Date',
    'sessionStorage',
    'location',
    'matchMedia',
    'setTimeout',
    BOOT_SCRIPT,
  )(
    { documentElement: root },
    { getItem: (key: string) => stored[key] ?? null },
    FakeDate,
    { getItem: () => (seen ? '1' : null) },
    { pathname: path, search },
    () => ({ matches: reduced }),
    (run: () => void, after: number) => root.timers.push({ run, after }),
  )
  return root
}

describe('loading drawing', () => {
  const now = new Date()
  it('starts on the first visit to the home page and always ends within 1.8 seconds', () => {
    const root = boot({}, now)
    expect(root.dataset.boot).toBe('on')
    expect(root.timers).toHaveLength(1)
    expect(root.timers[0]!.after).toBeLessThanOrEqual(1500)
    root.timers[0]!.run()
    expect(root.dataset.boot).toBe('done')
  })
  it.each([
    ['a second visit in the same session', {}, { seen: true }],
    ['another page', {}, { path: '/pricing' }],
    ['reduced motion', {}, { reduced: true }],
    ['3D switched off', { 'qcore-graphics': 'off' }, {}],
    ['a frozen test picture', {}, { search: '?chapter=c1&freeze=1' }],
  ] as Array<[string, Record<string, string>, Page]>)('is skipped for %s', (_, stored, page) => {
    const root = boot(stored, now, page)
    expect(root.dataset.boot).toBeUndefined()
    expect(root.timers).toHaveLength(0)
  })
})

describe('day and night', () => {
  it('follows the Beirut clock', () => {
    expect(beirutTheme(new Date('2026-12-28T04:29:00Z'))).toBe('night') // 06:29
    expect(beirutTheme(new Date('2026-12-28T04:30:00Z'))).toBe('day') // 06:30
    expect(beirutTheme(new Date('2026-12-28T16:30:00Z'))).toBe('night') // 18:30
    expect(beirutTheme(new Date('2026-07-01T15:29:00Z'))).toBe('day') // 18:29 in summer
  })
  it('the script in <head> agrees with the app for every half hour and choice', () => {
    for (let i = 0; i < 48; i++)
      for (const choice of ['auto', 'day', 'night'] as ThemeChoice[]) {
        const now = new Date(Date.UTC(2026, 6, 1, 0, i * 30))
        expect(boot({ 'qcore-theme': choice }, now).dataset.theme).toBe(resolveTheme(choice, now))
      }
  })
  it('knows before the first paint that 3D is switched off, so the page does not jump later', () => {
    expect(boot({ 'qcore-graphics': 'off' }, new Date()).dataset.quality).toBe('off')
    expect(boot({ 'qcore-graphics': 'high' }, new Date()).dataset.quality).toBeUndefined()
  })
  it('ignores damaged or unsafe saved lighting', () => {
    const bad = JSON.stringify({ mode: 'x', accent: { night: 'url(evil)', day: '#000000' } })
    expect(boot({ 'qcore-rgb': bad }, new Date(), { path: '/games' }).props).toEqual({})
    expect(boot({ 'qcore-rgb': '{broken' }, new Date()).dataset.rgb).toBeUndefined()
  })
})
