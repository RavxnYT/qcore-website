import { describe, expect, it } from 'vitest'
import { BOOT_SCRIPT } from './head-script'

type Page = { path?: string; search?: string; seen?: boolean; reduced?: boolean }
function boot(
  stored: Record<string, string>,
  { path = '/', search = '', seen = false, reduced = false }: Page = {},
) {
  const props: Record<string, string> = {}
  const root = {
    dataset: {} as Record<string, string>,
    props,
    style: { setProperty: (key: string, value: string) => void (props[key] = value) },
    timers: [] as Array<{ run: () => void; after: number }>,
  }
  new Function(
    'document',
    'localStorage',
    'sessionStorage',
    'location',
    'matchMedia',
    'setTimeout',
    BOOT_SCRIPT,
  )(
    { documentElement: root },
    { getItem: (key: string) => stored[key] ?? null },
    { getItem: () => (seen ? '1' : null) },
    { pathname: path, search },
    () => ({ matches: reduced }),
    (run: () => void, after: number) => root.timers.push({ run, after }),
  )
  return root
}

describe('loading drawing', () => {
  it('starts on the first visit to the home page and always ends within 1.8 seconds', () => {
    const root = boot({})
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
    const root = boot(stored, page)
    expect(root.dataset.boot).toBeUndefined()
    expect(root.timers).toHaveLength(0)
  })
})

describe('saved settings', () => {
  it('knows before the first paint that 3D is switched off, so the page does not jump later', () => {
    expect(boot({ 'qcore-graphics': 'off' }).dataset.quality).toBe('off')
    expect(boot({ 'qcore-graphics': 'high' }).dataset.quality).toBeUndefined()
  })
  it('shows the saved colour, also from the time when there was a light version', () => {
    const accent = (value: unknown) => boot({ 'qcore-rgb': JSON.stringify({ mode: 'wave', accent: value }) })
    expect(accent('#ff8800').props).toMatchObject({ '--accent': '#ff8800' })
    expect(accent('#ff8800').dataset.rgb).toBe('wave')
    expect(accent({ night: '#ff8800', day: '#663300' }).props).toMatchObject({ '--accent': '#ff8800' })
  })
  it('is always dark, also for visitors who had chosen the light version', () => {
    expect(boot({ 'qcore-theme': 'day' }).dataset.theme).toBeUndefined()
  })
  it('ignores damaged or unsafe saved lighting', () => {
    for (const accent of ['url(evil)', { night: 'url(evil)', day: '#000000' }, 7])
      expect(boot({ 'qcore-rgb': JSON.stringify({ mode: 'x', accent }) }, { path: '/games' }).props).toEqual(
        {},
      )
    expect(boot({ 'qcore-rgb': '{broken' }).dataset.rgb).toBeUndefined()
  })
})
