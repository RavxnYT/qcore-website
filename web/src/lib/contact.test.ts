import { describe, expect, it } from 'vitest'
import { readEnv } from '@/env'
import { branches } from '@/data/fixtures'
import { formatDuration, formatPrice, telLink, whatsappLink } from './contact'

describe('contact links', () => {
  it('builds WhatsApp and phone links', () => {
    expect(whatsappLink('+961 71 748 676', 'Hi & hello?')).toBe(
      'https://wa.me/96171748676?text=Hi%20%26%20hello%3F',
    )
    expect(telLink('96171748676')).toBe('tel:+96171748676')
  })
  it('every branch phone label matches its real number', () => {
    for (const branch of branches) expect(branch.phone).toBe(`961${branch.phoneLabel.replace(/\s/g, '')}`)
  })
  it('formats money and time', () => {
    expect([formatPrice(200), formatPrice(250), formatPrice(150000)]).toEqual(['$2', '$2.50', '$1,500'])
    expect([formatDuration(60), formatDuration(300), formatDuration(90)]).toEqual([
      '1 hour',
      '5 hours',
      '1h 30m',
    ])
  })
})

describe('environment', () => {
  it('explains what is missing', () => {
    expect(() => readEnv({ DATA_SOURCE: 'supabase' })).toThrow(/SUPABASE_SECRET_KEY: is required/)
    expect(readEnv({ ALLOW_DEMO_DATA: 'false', SUPABASE_SECRET_KEY: '' })).toMatchObject({
      DATA_SOURCE: 'fixtures',
      ALLOW_DEMO_DATA: false,
    })
  })
})
