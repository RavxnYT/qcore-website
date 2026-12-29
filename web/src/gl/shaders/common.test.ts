import fs from 'node:fs'
import path from 'node:path'
import { expect, it } from 'vitest'

it('no shader takes the square with pow(), because phones cannot do that with negative numbers', () => {
  const found = fs
    .readdirSync(import.meta.dirname)
    .filter((file) => file.endsWith('.ts') && !file.endsWith('.test.ts'))
    .flatMap((file) =>
      fs
        .readFileSync(path.join(import.meta.dirname, file), 'utf8')
        .split('\n')
        .map((line, i) => ({ line: line.replace(/\/\*.*?\*\//g, ''), at: `${file}:${i + 1}` })),
    )
    .filter(({ line }) => /\bpow\(.*,\s*2\.0\s*\)/.test(line))
    .map(({ at }) => at)
  expect(found).toEqual([])
})
