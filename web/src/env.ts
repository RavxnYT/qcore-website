import { z } from 'zod'

const schema = z
  .object({
    DATA_SOURCE: z.enum(['fixtures', 'supabase']).default('fixtures'),
    ALLOW_DEMO_DATA: z.stringbool().default(false),
    NEXT_PUBLIC_SITE_URL: z.url().default('http://localhost:3000'),
    NEXT_PUBLIC_SUPABASE_URL: z.string().optional(),
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().optional(),
    SUPABASE_SECRET_KEY: z.string().optional(),
  })
  .superRefine((env, ctx) => {
    if (env.DATA_SOURCE !== 'supabase') return
    for (const key of [
      'NEXT_PUBLIC_SUPABASE_URL',
      'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
      'SUPABASE_SECRET_KEY',
    ] as const) {
      if (!env[key])
        ctx.addIssue({ code: 'custom', path: [key], message: 'is required when DATA_SOURCE=supabase' })
    }
  })

export function readEnv(source: Record<string, string | undefined>) {
  // An empty line in .env means "not set".
  const filled = Object.fromEntries(Object.entries(source).filter(([, value]) => value !== ''))
  const result = schema.safeParse(filled)
  if (result.success) return result.data
  const lines = result.error.issues.map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`)
  throw new Error(`Environment settings are wrong. Check web/.env.local:\n${lines.join('\n')}`)
}

export const env = readEnv(process.env)
