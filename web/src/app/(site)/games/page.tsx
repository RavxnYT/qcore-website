import { PageIntro } from '@/components/site/PageIntro'
import { getGames } from '@/data'
import { GameCards } from '@/features/GameCards'

export const metadata = {
  title: 'Games',
  description: 'CS2, Dota 2, League of Legends, Fortnite and PUBG at Qcore.',
}

export default async function GamesPage() {
  return (
    <>
      <PageIntro title="Games">
        Ask your branch on WhatsApp what you can play today, and what else they have.
      </PageIntro>
      <div className="wrap pb-16 lg:pb-28">
        <GameCards games={await getGames()} />
      </div>
    </>
  )
}
