import { expect, it } from 'vitest'
import { asset, cleanPath } from './base-path'

it('knows a page by the same name in every folder', () => {
  for (const [pathname, base, page] of [
    ['/', '', '/'],
    ['/pricing', '', '/pricing'],
    ['/qcore-website/', '/qcore-website', '/'],
    ['/qcore-website', '/qcore-website', '/'],
    ['/qcore-website/branches/zouk/', '/qcore-website', '/branches/zouk'],
    ['/branches', '/qcore-website', '/branches'],
  ] as const)
    expect(cleanPath(pathname, base)).toBe(page)
  expect(asset('/posters/c1.webp')).toBe('/posters/c1.webp')
})
