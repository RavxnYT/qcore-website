import { LogoMark, LogoWord } from '@/components/brand/Logo'
import { MAIN_LINKS } from '@/components/nav/links'
import { TransitionLink } from '@/components/nav/TransitionLink'
import { DemoTag } from '@/components/ui/Demo'
import { getBranches, getMenu, getSocialLinks } from '@/data'
import { toHours } from '@/data/pick'
import type { Branch } from '@/data/types'
import { telLink } from '@/lib/contact'
import { FooterSettings } from './FooterSettings'
import { GraphicsNote, LightStrip, ResetLight, ThemeChoice } from './LightingControls'
import { OpenStatus } from './OpenStatus'
import { SocialButtons } from './SocialButtons'

/** One label for the whole line, saying what in it is not confirmed yet. */
const demoLabel = ({ demo }: Branch) =>
  demo.includes('phone') || demo.includes('address')
    ? 'Demo details'
    : demo.includes('hours')
      ? 'Demo hours'
      : null

export async function Footer() {
  const [branches, social, menu] = await Promise.all([getBranches(), getSocialLinks(), getMenu()])
  const links = [
    ...MAIN_LINKS,
    ...(menu.length ? [{ href: '/menu', label: 'Menu' }] : []),
    { href: '/book', label: 'Book' },
  ]
  return (
    <footer className="site-footer">
      <LightStrip />
      <div className="wrap grid gap-x-12 gap-y-6 pt-9 pb-5 lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:pt-12 xl:gap-x-20">
        <div className="flex items-center justify-between gap-4 lg:grid lg:content-between lg:justify-items-start">
          <TransitionLink
            href="/"
            aria-label="Qcore Billiards & E-Sports Lounge, home"
            className="flex min-h-11 min-w-11 items-center gap-3"
          >
            <LogoMark className="h-11 lg:h-16" />
            <LogoWord className="h-5 max-[26rem]:hidden lg:h-8" />
          </TransitionLink>
          <SocialButtons links={social} />
        </div>
        <ul className="branch-board" aria-label="Branches">
          {branches.map((branch) => {
            const demo = demoLabel(branch)
            return (
              <li key={branch.slug}>
                <TransitionLink href={`/branches/${branch.slug}`} className="text-lg font-bold">
                  {branch.shortName}
                </TransitionLink>
                <span className="board-place truncate text-muted">{branch.address}</span>
                <a href={telLink(branch.phone)} aria-label={`Call ${branch.name}, ${branch.phoneLabel}`}>
                  {branch.phoneLabel}
                </a>
                <span className="board-status">
                  <OpenStatus branch={toHours(branch)} labelled />
                </span>
                <span className="board-demo justify-self-end">{demo && <DemoTag what={demo} />}</span>
              </li>
            )
          })}
        </ul>
        <nav aria-label="Footer" className="footer-links">
          <ul className="flex flex-wrap gap-x-3 font-semibold max-sm:justify-between max-sm:text-[0.9375rem] max-[24rem]:text-sm sm:gap-x-6 lg:grid lg:justify-items-start">
            {links.map(({ href, label }) => (
              // On phones "Book" is always in the header.
              <li key={href} className={href === '/book' ? 'max-sm:hidden' : ''}>
                <TransitionLink href={href}>{label}</TransitionLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="wrap">
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-1 border-t py-3 lg:py-4">
          <div className="flex flex-wrap items-center gap-x-5 lg:order-last">
            <ThemeChoice hideLabel />
            <ResetLight />
            <FooterSettings />
          </div>
          <div className="footer-links flex flex-wrap items-center gap-x-6 text-muted">
            <span>© {new Date().getFullYear()} Qcore</span>
            <TransitionLink href="/privacy">Privacy</TransitionLink>
            <TransitionLink href="/terms">Terms</TransitionLink>
          </div>
          <GraphicsNote className="w-full text-base lg:order-last" />
        </div>
      </div>
    </footer>
  )
}
