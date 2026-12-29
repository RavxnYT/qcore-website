import { Hud } from '@/components/hud/Hud'
import { getBranches, getGames, getPackages, getRigParts, getTexts, getTournaments } from '@/data'
import { ButtonLink } from '@/components/ui/Button'
import { toHours } from '@/data/pick'
import { Break } from '@/features/Break'
import { BranchCards } from '@/features/BranchCards'
import { Arena } from '@/features/Arena'
import { Arrival } from '@/features/Arrival'
import { Exit } from '@/features/Exit'
import { Hero } from '@/features/Hero'
import { PackageList } from '@/features/packages'
import { Rig } from '@/features/Rig'
import { Shapes } from '@/features/Shapes'
import { TournamentChapter } from '@/features/TournamentChapter'

export const revalidate = 3600

export default async function HomePage() {
  const [branches, games, packages, tournaments, rigParts, texts] = await Promise.all([
    getBranches(),
    getGames(),
    getPackages(),
    getTournaments(),
    getRigParts(),
    getTexts(),
  ])
  return (
    <>
      <Hud />
      <Hero branches={branches.map(toHours)} text={texts.hero} />
      <Arrival />

      <Shapes gameNames={games.map((game) => game.name)} texts={texts} />

      <BranchCards branches={branches} />

      <Rig parts={rigParts} />

      <Arena games={games} />

      <Break />

      <TournamentChapter
        events={tournaments.map((event) => {
          const branch = branches.find(({ slug }) => slug === event.branchSlug)
          return {
            ...event,
            // The home page shows a drawn bracket of its own. The real one is on the page of the tournaments.
            matches: [],
            gameName: games.find(({ slug }) => slug === event.gameSlug)?.name ?? 'Billiards',
            branch: branch ? { name: branch.name, phone: branch.phone, mapsUrl: branch.mapsUrl } : null,
          }
        })}
        contact={{ name: branches[0]!.name, phone: branches[0]!.phone }}
      />

      <section id="c9" data-chapter="c9" className="wrap py-16 lg:py-28">
        <h2 className="mb-8 lg:mb-12">Prices</h2>
        <PackageList packages={packages} />
        <ButtonLink href="/book" className="mt-8">
          Book a station
        </ButtonLink>
      </section>

      <Exit text={texts.exit} />
    </>
  )
}
