import { ButtonLink } from '@/components/ui/Button'
import { DemoTag } from '@/components/ui/Demo'
import type { Package } from '@/data/types'
import { formatDuration, formatPrice } from '@/lib/contact'

const KIND = { pc: 'PC', console: 'Console', billiards: 'Billiards', mixed: 'Groups' } as const

/** The packages: a price list on phones, cards side by side on larger screens. */
export function PackageList({ packages }: { packages: Package[] }) {
  return (
    <ul className="packs">
      {packages.map((item) => (
        <li key={item.slug} data-kind={item.kind} className="pack">
          <span className="pack-kind">{KIND[item.kind]}</span>
          <h3>{item.className}</h3>
          <p>{item.tagline}</p>
          <p className="pack-price">
            <b>{formatPrice(item.priceCents)}</b>
            <span>{formatDuration(item.minutes)}</span>
            {item.isDemo && (
              <span className="pack-demo">
                <DemoTag what="Demo price" />
              </span>
            )}
          </p>
          <ul className="pack-list">
            {item.features.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
          <ButtonLink href="/book" variant="link" aria-label={`Book ${item.className}`}>
            Book
          </ButtonLink>
        </li>
      ))}
    </ul>
  )
}
