import { PageIntro } from '@/components/site/PageIntro'
import { getBranches, getGames, getTournaments } from '@/data'
import { TournamentPanel } from '@/features/tournaments'

export const metadata = {
  title: 'Tournaments',
  description: 'Esports and billiards tournaments at Qcore, with prizes.',
}
export const revalidate = 3600

export default async function TournamentsPage() {
  const [tournaments, branches, games] = await Promise.all([getTournaments(), getBranches(), getGames()])
  return (
    <>
      <PageIntro title="Tournaments">
        Bring a team or come alone. Brackets, results and history will live here.
      </PageIntro>
      <div className="wrap grid gap-24 pb-16 lg:pb-28">
        {tournaments.map((item) => (
          <TournamentPanel
            key={item.slug}
            tournament={item}
            branch={branches.find((b) => b.slug === item.branchSlug)}
            game={games.find((g) => g.slug === item.gameSlug)}
          />
        ))}
      </div>
    </>
  )
}
