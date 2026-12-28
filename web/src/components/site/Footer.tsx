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
    <footer className="relative border-t pt-14 pb-20 lg:pt-16 lg:pb-28">
      <div className="wrap grid gap-12 lg:grid-cols-[1fr_1.4fr_1fr] lg:gap-14">
        <div className="grid content-start gap-8">
          <LogoFull
            className="h-32 w-auto justify-self-start lg:h-44"
            label="Qcore Billiards & E-Sports Lounge"
          />
          <SocialButtons links={social} />
        </div>
        <ul className="grid content-start gap-x-5 gap-y-7 min-[24rem]:grid-cols-2 sm:gap-x-10">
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
      <div className="wrap mt-12 grid grid-cols-2 items-center gap-x-6 min-[24rem]:grid-cols-3 gap-y-1 text-muted sm:flex sm:flex-wrap sm:gap-x-8 sm:gap-y-2 lg:mt-14">
        <span className="max-sm:order-last max-sm:col-span-full max-sm:pt-4">
          © {new Date().getFullYear()} Qcore
        </span>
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
