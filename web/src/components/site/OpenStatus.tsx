'use client'
import { DemoTag } from '@/components/ui/Demo'
import type { BranchHours } from '@/data/pick'
import { openStatus } from '@/lib/hours'
import { useNow } from '@/lib/use-now'

/**
 * Open or closed right now. Demo hours give a demo status, so the label belongs to it. `labelled` is only for places
 * that show a Demo label for the whole row.
 */
export function OpenStatus({
  branch: { hours, specialDays, isDemo },
  labelled = false,
}: {
  branch: BranchHours
  labelled?: boolean
}) {
  const now = useNow()
  const status = now && openStatus(hours, now, specialDays)
  return (
    <span
      className={`inline-flex items-center gap-x-2 font-semibold ${labelled ? '' : 'min-w-40 flex-wrap'}`}
    >
      {/* Shape and words carry the meaning too, not only the colour. */}
      <span
        aria-hidden
        className={`size-2.5 rotate-45 border-2 ${status?.open ? 'border-accent-ink bg-accent-ink' : 'border-line-strong'}`}
      />
      <span className={`whitespace-nowrap ${status ? '' : 'text-muted'}`}>
        {status ? status.label : 'Checking hours'}
      </span>
      {isDemo && !labelled && <DemoTag />}
    </span>
  )
}

export function OpenCount({ branches }: { branches: BranchHours[] }) {
  const now = useNow()
  if (!now) return <span>{branches.length} branches</span>
  const open = branches.filter((branch) => openStatus(branch.hours, now, branch.specialDays).open).length
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      {open ? `${open} of ${branches.length} open now` : 'All branches are closed right now'}
      {branches.some((branch) => branch.isDemo) && <DemoTag />}
    </span>
  )
}
