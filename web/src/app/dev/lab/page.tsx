import { notFound } from 'next/navigation'
import { Chevrons, LogoFull, LogoMark } from '@/components/brand/Logo'
import { DrawPaths } from '@/components/motion/DrawPaths'
import { Marquee } from '@/components/motion/Marquee'
import { SiteShell } from '@/components/site/SiteShell'
import { Demos } from './Demos'
import { StageLab } from './StageLab'

export const metadata = { title: 'Lab', robots: { index: false } }
const COLOURS = [
  'bg',
  'surface',
  'line',
  'line-strong',
  'text',
  'text-muted',
  'accent',
  'accent-ink',
  'core-ink',
  'lamp',
  'lamp-ink',
  'danger-ink',
]

/** Every building block in one place. Not available in production. */
export default function LabPage() {
  if (process.env.NODE_ENV === 'production') notFound()
  return (
    <SiteShell>
      <div className="wrap grid gap-16 pt-32 pb-24">
        <h1>Lab</h1>
        <section className="flex flex-wrap items-end gap-10">
          <LogoFull className="h-64" />
          {['h-4', 'h-8', 'h-16', 'h-32'].map((size) => (
            <LogoMark key={size} className={size} />
          ))}
          <Chevrons count={6} className="h-12 text-accent-ink" />
        </section>
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(130px,1fr))] gap-3">
          {COLOURS.map((name) => (
            <li key={name}>
              <div className="h-16 border" style={{ background: `var(--${name})` }} />
              <span className="text-sm">{name}</span>
            </li>
          ))}
        </ul>
        <section>
          <h1>Heading 1</h1>
          <h2>Heading 2</h2>
          <h3>Heading 3</h3>
          <p>Body text for reading.</p>
          <p className="hud">Hud label 0123456789</p>
        </section>
        <section className="grid gap-2">
          <h2>Spacing</h2>
          {[4, 8, 12, 16, 24, 32, 48, 64, 96].map((size) => (
            <div key={size} className="flex items-center gap-4">
              <span className="w-12">{size}</span>
              <span className="h-4 bg-accent" style={{ width: size }} />
            </div>
          ))}
          <p>Side padding of the page: 16 to 64 px (--gutter)</p>
        </section>
        <StageLab />
        <Demos />
        <section className="grid gap-6">
          <h2>Motion</h2>
          <Marquee>
            <span className="pe-10 text-6xl font-extrabold whitespace-nowrap uppercase">
              Leans with scroll speed
            </span>
            <span className="pe-10 text-6xl font-extrabold whitespace-nowrap uppercase">
              Leans with scroll speed
            </span>
          </Marquee>
          <div data-tilt className="cut panel w-72 p-8 [--cut:26px]">
            <h3>Tilt card</h3>
            <p>Move the mouse over me.</p>
          </div>
          <DrawPaths>
            <svg
              viewBox="0 0 600 80"
              className="w-full max-w-2xl"
              fill="none"
              stroke="var(--accent-ink)"
              strokeWidth="4"
            >
              <path data-draw d="M2 10h200v60h200V40h196" />
            </svg>
          </DrawPaths>
        </section>
      </div>
    </SiteShell>
  )
}
