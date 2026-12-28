import { describe, expect, it } from 'vitest'
import { parseTestMode } from './test-mode'

describe('test mode', () => {
  it('reads every setting', () => {
    expect(parseTestMode('?chapter=c5&progress=0.6&freeze=1&quality=high&theme=night&rgb=470', true)).toEqual(
      {
        chapter: 'c5',
        progress: 0.6,
        freeze: true,
        quality: 'high',
        theme: 'night',
        rgb: 110,
        event: null,
      },
    )
  })
  it('ignores nonsense', () => {
    expect(parseTestMode('?chapter=c99&progress=abc&freeze=yes&quality=ultra&theme=x&rgb=', true)).toEqual({
      chapter: null,
      progress: 0,
      freeze: false,
      quality: null,
      theme: null,
      rgb: null,
      event: null,
    })
  })
  it('does nothing in a real production build', () => {
    expect(parseTestMode('?freeze=1&quality=off&chapter=c5', false)).toMatchObject({
      freeze: false,
      quality: null,
      chapter: null,
    })
  })
})
