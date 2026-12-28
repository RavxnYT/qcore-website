import { SiteShell } from '@/components/site/SiteShell'
import { ButtonLink } from '@/components/ui/Button'

export default function NotFound() {
  return (
    <SiteShell>
      <section data-spot className="relative isolate flex min-h-svh items-center overflow-hidden">
        <div
          aria-hidden
          className="absolute inset-0 -z-10 opacity-[calc(0.45*var(--glow))] [background:radial-gradient(340px_circle_at_var(--spot-x,60%)_var(--spot-y,40%),var(--lamp),transparent_72%)]"
        />
        <div className="wrap grid gap-7">
          <h1>Scratch</h1>
          <p className="max-w-[40ch] text-lg">The cue ball went in, and this page is not on the table.</p>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/">Back to home</ButtonLink>
            <ButtonLink href="/branches" variant="secondary">
              Find a branch
            </ButtonLink>
          </div>
        </div>
      </section>
    </SiteShell>
  )
}
