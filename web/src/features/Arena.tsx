import { Chevrons } from '@/components/brand/Logo'
import { ButtonLink } from '@/components/ui/Button'
import type { Game } from '@/data/types'
import { chapterLength } from '@/motion/chapters'
import { ArenaMotion } from './ArenaMotion'
import { ChapterStill } from './ChapterStill'

/** C6: every game has its own environment. Computers travel sideways while scrolling, phones swipe (F30, F31). */
export function Arena({ games }: { games: Game[] }) {
  return (
    <section
      id="c6"
      data-chapter="c6"
      data-pinned
      aria-labelledby="arena-title"
      className="chapter-pinned"
      style={chapterLength('c6')}
    >
      <ArenaMotion />
      <div data-pinned-screen className="chapter-screen arena">
        <ul className="arena-row" tabIndex={0} aria-label="Games">
          {games.map((game, i) => (
            <li key={game.slug} data-arena={game.art}>
              <ChapterStill id={`c6-${game.art}`} />
              <div className="wrap">
                {/* Chevrons point to where the next game comes from (plan 3). Phones have no scroll bar to tell. */}
                <p className="hud mb-3 flex items-center gap-3" aria-hidden>
                  {i + 1} / {games.length}
                  {i < games.length - 1 && (
                    <Chevrons count={3} className="march h-3.5 text-accent-ink lg:hidden" />
                  )}
                </p>
                <h3>{game.name}</h3>
                <p className="mt-3 text-lg">
                  {game.genre}, {game.format}
                </p>
              </div>
            </li>
          ))}
        </ul>
        <h2 id="arena-title" className="arena-title">
          Choose your arena
        </h2>
        <div className="arena-foot">
          <ButtonLink href="/games" variant="secondary">
            All games
          </ButtonLink>
          <div className="arena-tabs" role="group" aria-label="Choose a game">
            {games.map((game, i) => (
              <button key={game.slug} type="button" data-game={game.name} aria-current={i === 0 || undefined}>
                <span>{game.name}</span>
              </button>
            ))}
          </div>
        </div>
        <p data-announce aria-live="polite" className="sr-only" />
      </div>
    </section>
  )
}
