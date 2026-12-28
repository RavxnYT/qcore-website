'use client'
import { Button, ButtonLink } from '@/components/ui/Button'

/** Shown when a page breaks. The header, footer and 3D background keep working. */
export default function PageError({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="wrap grid min-h-svh content-center justify-items-start gap-7">
      <h1>Foul</h1>
      <p className="max-w-[40ch] text-lg">
        Something went wrong on this page. Try again, or go back to the start.
      </p>
      <div className="flex flex-wrap gap-3">
        <Button onClick={reset}>Try again</Button>
        <ButtonLink href="/" variant="secondary">
          Back to home
        </ButtonLink>
      </div>
    </section>
  )
}
