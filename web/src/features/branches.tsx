import { BranchAddress, PhoneNote } from '@/components/site/BranchContact'
import { toHours } from '@/data/pick'
import { Chevrons } from '@/components/brand/Logo'
import { OpenStatus } from '@/components/site/OpenStatus'
import { ButtonLink } from '@/components/ui/Button'
import { DemoTag } from '@/components/ui/Demo'
import type { Branch } from '@/data/types'
import { stationList } from '@/lib/branch-text'
import { whatsappLink } from '@/lib/contact'
import { TransitionLink } from '@/components/nav/TransitionLink'

export const COUNT_LABELS = {
  pc: 'PCs',
  console: 'consoles',
  billiards: 'billiard tables',
  vip: 'VIP rooms',
} as const

export const bookingMessage = (branch: Branch) => `Hi ${branch.name}, I would like to book a station.`

/** One row per branch, like a scoreboard. The home page shows stacking cards instead, see BranchCards.tsx. */
export function BranchRows({ branches }: { branches: Branch[] }) {
  return (
    <ul>
      {branches.map((branch) => (
        <li
          key={branch.slug}
          className="group relative grid gap-x-8 gap-y-5 border-t py-8 last:border-b lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_auto] lg:items-center"
        >
          <div>
            <h3 className="text-[clamp(2rem,4.4vw,4rem)]! leading-none! uppercase">
              <TransitionLink
                href={`/branches/${branch.slug}`}
                className="inline-flex min-h-11 items-center gap-5 group-hover:text-accent-ink"
              >
                {branch.shortName}
                <Chevrons
                  count={3}
                  className="hidden h-[0.55em] -translate-x-4 text-accent-ink opacity-0 transition-[opacity,translate] duration-(--dur-3) ease-(--ease-out) group-hover:translate-x-0 group-hover:opacity-100 sm:block"
                />
              </TransitionLink>
            </h3>
            <p className="mt-2 text-muted">
              <BranchAddress branch={branch} />
            </p>
          </div>
          <div className="grid gap-1.5">
            <OpenStatus branch={toHours(branch)} />
            <p className="text-muted">
              {stationList(branch.counts, ['pc', 'console', 'billiards'])}{' '}
              {branch.demo.includes('counts') && <DemoTag />}
            </p>
          </div>
          <div className="action-row">
            <ButtonLink href={branch.mapsUrl} variant="secondary" aria-label={`Directions to ${branch.name}`}>
              Directions
            </ButtonLink>
            <ButtonLink
              href={whatsappLink(branch.phone, bookingMessage(branch))}
              aria-label={`WhatsApp ${branch.name}`}
            >
              WhatsApp
            </ButtonLink>
            <PhoneNote branch={branch} />
          </div>
        </li>
      ))}
    </ul>
  )
}
