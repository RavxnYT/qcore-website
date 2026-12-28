import { Chevrons, LogoMark } from '@/components/brand/Logo'
import { Hud } from '@/components/hud/Hud'
import { Marquee } from '@/components/motion/Marquee'
import { ButtonLink } from '@/components/ui/Button'
import { getBranches, getGames, getPackages, getRigParts, getTournaments } from '@/data'
import { toHours } from '@/data/pick'
import { BranchCards } from '@/features/BranchCards'
import { Arrival } from '@/features/Arrival'
import { Hero } from '@/features/Hero'
import { ClassCards } from '@/features/packages'
import { Rig } from '@/features/Rig'
import { Shapes } from '@/features/Shapes'
import { TournamentPanel } from '@/features/tournaments'

export const revalidate = 3600

export default async function HomePage() {
  const [branches, games, packages, tournaments, rigParts] = await Promise.all([
    getBranches(),
    getGames(),
    getPackages(),
    getTournaments(),
    getRigParts(),
  ])
  const next = tournaments[0]
  return (
    <>
      <Hud />
      <Hero branches={branches.map(toHours)} />
      <Arrival />

      <Shapes gameNames={games.map((game) => game.name)} />

      <BranchCards branches={branches} />

      <Rig parts={rigParts} />

      <section id="c6" data-chapter="c6" className="grid gap-12 py-28">
        <h2 className="wrap">Choose your arena</h2>
        <Marquee>
          {games.map((game) => (
            <span
              key={game.slug}
              className="flex items-center gap-10 pe-10 text-[clamp(3rem,9vw,8rem)] leading-none font-extrabold whitespace-nowrap uppercase [font-stretch:125%]"
            >
              {game.name}
              <Chevrons count={3} className="h-[0.5em] text-accent-ink" />
            </span>
          ))}
        </Marquee>
        <div className="wrap">
          <ButtonLink href="/games" variant="secondary">
            All games
          </ButtonLink>
        </div>
      </section>

      {next && (
        <section id="c8" data-chapter="c8" className="wrap py-28">
          <h2 className="mb-12">Next tournament</h2>
          <TournamentPanel
            tournament={next}
            branch={branches.find((b) => b.slug === next.branchSlug)}
            game={games.find((g) => g.slug === next.gameSlug)}
          />
        </section>
      )}

      <section id="c9" data-chapter="c9" className="wrap py-28">
        <h2 className="mb-12">Choose your class</h2>
        <ClassCards packages={packages} />
      </section>

      <section
        id="c11"
        data-chapter="c11"
        className="wrap grid items-center gap-12 py-28 lg:min-h-svh lg:grid-cols-[1.25fr_1fr]"
      >
        <div className="grid justify-items-start gap-7">
          <h2>See you inside</h2>
          <p className="max-w-[40ch] text-lg">Pick a branch, tell us when, and your station is waiting.</p>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/book">Book a station</ButtonLink>
            <ButtonLink href="/branches" variant="secondary">
              Find a branch
            </ButtonLink>
          </div>
        </div>
        <div data-gl-anchor="exit-mark" className="mx-auto aspect-[669/819] h-[38svh] lg:h-[64svh]">
          <div data-poster className="grid size-full place-items-center">
            <LogoMark className="h-[94%]" />
          </div>
        </div>
      </section>
    </>
  )
}
