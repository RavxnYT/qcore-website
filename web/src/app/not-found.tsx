import { PageMissing } from '@/components/site/PageMissing'
import { SiteShell } from '@/components/site/SiteShell'

/** For addresses that belong to no page at all. */
export default function NotFound() {
  return (
    <SiteShell>
      <PageMissing />
    </SiteShell>
  )
}
