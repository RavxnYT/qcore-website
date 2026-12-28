import { ButtonLink } from '@/components/ui/Button'
import { DemoTag } from '@/components/ui/Demo'
import type { Package } from '@/data/types'
import { formatDuration, formatPrice } from '@/lib/contact'

const KIND = { pc: 'PC', console: 'Console', billiards: 'Billiards', mixed: 'Group' } as const

/** Packages shown like selectable classes (F32). Phones swipe through them, the next card always looks in. */
export function ClassCards({ packages }: { packages: Package[] }) {
  return (
    <ul className="class-row grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
      {packages.map((item) => {
        const lamp = item.kind === 'billiards'
        return (
          <li
            key={item.slug}
            data-tilt
            className={`cut panel flex flex-col gap-5 p-6 sm:max-xl:last:odd:col-span-2 [--cut:26px] hover:[--panel-line:var(--card)] ${lamp ? '[--card:var(--lamp-ink)]' : '[--card:var(--accent-ink)]'}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
              <span className="font-semibold text-(--card)">{KIND[item.kind]}</span>
              {item.isDemo && <DemoTag what="Demo price" />}
            </div>
            <div>
              <h3 className="uppercase xl:text-[1.45rem]!">{item.className}</h3>
              <p className="mt-1 text-muted">{item.tagline}</p>
            </div>
            <p className="text-5xl leading-none font-extrabold [font-stretch:112%]">
              {formatPrice(item.priceCents)}
              <span className="ms-2 inline-block text-base font-medium text-muted">
                {formatDuration(item.minutes)}
              </span>
            </p>
            <ul className="grid gap-1.5 border-t pt-4">
              {item.features.map((feature) => (
                <li key={feature} className="flex gap-2.5">
                  <span aria-hidden className="mt-2.5 size-1.5 shrink-0 rotate-45 bg-(--card)" />
                  {feature}
                </li>
              ))}
            </ul>
            <ButtonLink
              href="/book"
              variant="secondary"
              className="mt-auto"
              aria-label={`Book ${item.className}`}
            >
              Book
            </ButtonLink>
          </li>
        )
      })}
    </ul>
  )
}
