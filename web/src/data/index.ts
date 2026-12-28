import 'server-only'
import { env } from '@/env'
import * as fixtures from './fixtures'

// Pages read data only through this file. The database versions arrive in step M5.

if (env.DATA_SOURCE === 'supabase') {
  throw new Error('DATA_SOURCE=supabase is not available yet (plan step M5). Use DATA_SOURCE=fixtures.')
}
if (process.env.NODE_ENV === 'production' && !env.ALLOW_DEMO_DATA) {
  throw new Error(
    'This production build would publish demo prices, hours and counts as if they were real.\n' +
      'Connect the real database (DATA_SOURCE=supabase), or set ALLOW_DEMO_DATA=true for a private preview.',
  )
}

export const getBranches = async () => fixtures.branches
export const getBranch = async (slug: string) => fixtures.branches.find((b) => b.slug === slug) ?? null
export const getGames = async () => fixtures.games
export const getRigParts = async () => fixtures.rigParts
export const getPackages = async () => fixtures.packages
export const getTournaments = async () => fixtures.tournaments
export const getSocialLinks = async () => fixtures.social
