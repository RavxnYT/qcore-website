import 'server-only'
import { createClient } from '@supabase/supabase-js'
import { env } from '@/env'
import { databaseSource } from './read'

/**
 * The public side of the database, with the rights of a visitor: only the views in 000500_public_views.sql, and only
 * reading. There is no session here, so finished pages can be shared by everybody.
 */
export function supabaseSource() {
  const client = createClient(env.NEXT_PUBLIC_SUPABASE_URL!, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  })
  return databaseSource(async (view) => {
    const { data, error } = await client.from(view).select('*')
    if (error) throw new Error(`The database did not answer for ${view}: ${error.message}`)
    return data
  })
}
