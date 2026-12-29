import 'server-only'
import { env } from '@/env'
import * as fixtures from './fixtures'
import { supabaseSource } from './supabase/client'
import type { DataSource } from './supabase/read'
import { withDefaults } from './texts'

// Pages read data only through this file.

if (process.env.NODE_ENV === 'production' && env.DATA_SOURCE === 'fixtures' && !env.ALLOW_DEMO_DATA) {
  throw new Error(
    'This production build would publish demo prices, hours and counts as if they were real.\n' +
      'Connect the real database (DATA_SOURCE=supabase), or set ALLOW_DEMO_DATA=true for a private preview.',
  )
}

const source: DataSource =
  env.DATA_SOURCE === 'supabase'
    ? supabaseSource()
    : {
        getBranches: async () => fixtures.branches,
        getGames: async () => fixtures.games,
        getRigParts: async () => fixtures.rigParts,
        getPackages: async () => fixtures.packages,
        getTournaments: async () => fixtures.tournaments,
        getSocialLinks: async () => fixtures.social,
        getTexts: async () => withDefaults({}),
        getAnnouncement: async () => null,
        getMenu: async () => [],
      }

export const {
  getBranches,
  getGames,
  getRigParts,
  getPackages,
  getTournaments,
  getSocialLinks,
  getTexts,
  getAnnouncement,
  getMenu,
} = source
export const getBranch = async (slug: string) =>
  (await getBranches()).find((branch) => branch.slug === slug) ?? null
