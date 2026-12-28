import { PageIntro } from '@/components/site/PageIntro'
import { getGames } from '@/data'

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
      <ul className="wrap pb-28">
        {(await getGames()).map((game) => (
          <li
            key={game.slug}
            className="group grid items-baseline gap-x-8 gap-y-2 border-t py-7 last:border-b md:grid-cols-[1fr_14rem_10rem]"
          >
            <h2 className="text-[clamp(2rem,6vw,5.5rem)]! transition-[font-stretch] duration-(--dur-3) ease-(--ease-out) group-hover:[font-stretch:125%]">
              {game.name}
            </h2>
            <span className="text-muted">{game.genre}</span>
            <span className="text-muted">{game.format}</span>
          </li>
        ))}
      </ul>
    </>
  )
}
