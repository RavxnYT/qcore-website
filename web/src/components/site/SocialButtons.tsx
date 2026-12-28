import { siDiscord, siFacebook, siInstagram, siTiktok, siYoutube } from 'simple-icons'
import type { SocialLink, SocialPlatform } from '@/data/types'
import { SoonButton } from './SoonButton'

const ICONS: Record<SocialPlatform, string> = {
  instagram: siInstagram.path,
  tiktok: siTiktok.path,
  facebook: siFacebook.path,
  discord: siDiscord.path,
  youtube: siYoutube.path,
}
const box =
  'cut panel grid size-12 place-items-center hover:text-accent-ink hover:[--panel-line:var(--accent-ink)]'

/** Drawn on the server, so the icons are part of the page and not of the JavaScript. */
export function SocialButtons({ links }: { links: SocialLink[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {links.map(({ platform, label, url }) => {
        const icon = (
          <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden>
            <path d={ICONS[platform]} />
          </svg>
        )
        return (
          <li key={platform}>
            {url ? (
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Qcore on ${label}`}
                data-magnetic
                className={box}
              >
                {icon}
              </a>
            ) : (
              <SoonButton label={label} className={box}>
                {icon}
              </SoonButton>
            )}
          </li>
        )
      })}
    </ul>
  )
}
