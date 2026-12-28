import { BranchAddress, PhoneNote } from '@/components/site/BranchContact'
import { toHours } from '@/data/pick'
import { LogoFull } from '@/components/brand/Logo'
import { MAIN_LINKS } from '@/components/nav/links'
import { getBranches, getSocialLinks } from '@/data'
import { telLink } from '@/lib/contact'
import { LightingControls } from './LightingControls'
import { OpenStatus } from './OpenStatus'
import { SocialButtons } from './SocialButtons'
import { TransitionLink } from '@/components/nav/TransitionLink'

export async function Footer() {
  const [branches, social] = await Promise.all([getBranches(), getSocialLinks()])
  return (
    <footer className="relative border-t pt-16 pb-28">
      <div className="wrap grid gap-14 lg:grid-cols-[1fr_1.4fr_1fr]">
        <div className="grid content-start gap-8">
          <LogoFull className="h-44 w-auto justify-self-start" label="Qcore Billiards & E-Sports Lounge" />
          <SocialButtons links={social} />
        </div>
        <ul className="grid content-start gap-x-10 gap-y-7 sm:grid-cols-2">
          {branches.map((branch) => (
            <li key={branch.slug} className="grid gap-1">
              <TransitionLink
                href={`/branches/${branch.slug}`}
                className="inline-flex min-h-11 w-fit items-center text-lg font-bold hover:text-accent-ink"
              >
                {branch.name}
              </TransitionLink>
              <span className="text-muted">
                <BranchAddress branch={branch} />
              </span>
              <span className="flex flex-wrap items-center gap-2">
                <a
                  href={telLink(branch.phone)}
                  className="inline-flex min-h-11 w-fit items-center hover:text-accent-ink"
                >
                  {branch.phoneLabel}
                </a>
                <PhoneNote branch={branch} />
              </span>
              <OpenStatus branch={toHours(branch)} />
            </li>
          ))}
        </ul>
        <LightingControls />
      </div>
      <div className="wrap mt-14 flex flex-wrap items-center gap-x-8 gap-y-2 text-muted">
        <span>© {new Date().getFullYear()} Qcore</span>
        {[
          ...MAIN_LINKS,
          { href: '/book', label: 'Book' },
          { href: '/privacy', label: 'Privacy' },
          { href: '/terms', label: 'Terms' },
        ].map((link) => (
          <TransitionLink
            key={link.href}
            href={link.href}
            className="inline-flex min-h-11 min-w-11 items-center hover:text-accent-ink"
          >
            {link.label}
          </TransitionLink>
        ))}
      </div>
    </footer>
  )
}
