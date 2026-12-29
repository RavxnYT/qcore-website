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
const box = 'grid size-11 place-items-center text-muted hover:text-text'

/** Drawn on the server, so the icons are part of the page and not of the JavaScript. */
export function SocialButtons({ links }: { links: SocialLink[] }) {
  return (
    <ul className="-me-3 flex flex-wrap sm:gap-1">
      {links.map(({ platform, label, url }) => {
        const icon = (
          <svg viewBox="0 0 24 24" className="size-[1.35rem]" fill="currentColor" aria-hidden>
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
