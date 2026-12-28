import type { Game } from '@/data/types'
import { asset } from '@/lib/base-path'

/** The games with their drawn environments from C6. Only the picture of the current theme is downloaded. */
export function GameCards({ games }: { games: Game[] }) {
  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {games.map((game) => (
        <li
          key={game.slug}
          className="cut group relative isolate flex min-h-60 flex-col justify-end overflow-hidden p-6 [--cut:26px] sm:min-h-72 md:first:col-span-2 md:first:min-h-96 lg:p-8"
        >
          {(['night', 'day'] as const).map((theme) => (
            // Static files that are already small, so next/image has nothing to add here.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={theme}
              src={asset(`/posters/c6-${game.art}-${theme}.webp`)}
              alt=""
              loading="lazy"
              data-only={theme}
              className="absolute inset-0 -z-20 size-full object-cover transition-transform duration-(--dur-4) ease-(--ease-out) group-hover:scale-105 motion-reduce:transform-none"
            />
          ))}
          <div
            aria-hidden
            className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,color-mix(in_oklab,var(--bg)_88%,transparent)_18%,color-mix(in_oklab,var(--bg)_48%,transparent)_48%,transparent_78%)]"
          />
          <h2 className="text-[clamp(1.9rem,4.4vw,4rem)]!">{game.name}</h2>
          <p className="mt-2 font-semibold">
            {game.genre}, {game.format}
          </p>
        </li>
      ))}
    </ul>
  )
}
