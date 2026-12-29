import { LateExtras } from './LateExtras'
import { SiteHeader } from '@/components/nav/SiteHeader'
import { Toaster } from '@/components/ui/Toaster'
import { getAnnouncement, getBranches } from '@/data'
import { toHours } from '@/data/pick'
import { StageHost } from '@/gl/StageHost'
import { Announcement } from './Announcement'
import { ClientBoot } from './ClientBoot'
import { Footer } from './Footer'
import { PageRuntime } from './PageRuntime'

export async function SiteShell({ children }: { children: React.ReactNode }) {
  const [branches, announcement] = await Promise.all([getBranches(), getAnnouncement()])
  return (
    <>
      <a
        href="#content"
        className="btn btn-primary fixed top-2 left-2 z-(--z-cursor) -translate-y-24 focus:translate-y-0"
      >
        Skip to content
      </a>
      <SiteHeader branches={branches.map(toHours)} />
      {/* Everything that changes during a page transition. The header and the 3D canvas stay. */}
      <div id="page">
        <main id="content" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <Footer />
      </div>
      <StageHost />
      <PageRuntime />
      {announcement && <Announcement {...announcement} />}
      <Toaster />
      <LateExtras />
      <ClientBoot />
    </>
  )
}
