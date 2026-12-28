'use client'
import { useState } from 'react'
import type { ArenaArt, BranchArt } from '@/data/types'
import { asset } from '@/lib/base-path'
import { useStage } from '@/stores/stage'
import { useLighting } from '@/stores/lighting'

/**
 * A still picture of the 3D scene, for visitors without 3D or with reduced motion.
 * It is only downloaded when it is needed. Made by `pnpm stills`.
 */
type Props = {
  id:
    | 'c1'
    | 'c2-entrance'
    | 'c2-pcs'
    | 'c2-billiards'
    | 'c3-ball'
    | 'c3-crosshair'
    | `c4-${BranchArt}`
    | `c6-${ArenaArt}`
    | 'c5-rig'
    | 'c5-parts'
    | 'c7-break'
  /** Only for the moment in which lost 3D starts again. */
  gapOnly?: boolean
}
export function ChapterStill({ id, gapOnly = false }: Props) {
  const off = useStage((state) => state.waiting || (!gapOnly && state.level === 'off'))
  const theme = useLighting((state) => state.theme)
  const [missing, setMissing] = useState(false)
  const [loaded, setLoaded] = useState(false)
  if (!off || missing) return null
  // Pictures of one object: it has to stay whole, so they are taken for more screen shapes (BUG-027).
  const hasShape = id === 'c1' || id.startsWith('c3') || id === 'c5-rig'
  const isCard = id.startsWith('c4')
  // Shown whole, because names point at it (see rig-names.ts).
  const isWhole = id === 'c5-parts'
  const isScene = id.startsWith('c6')
  // A picture in the text and not behind it, the same one for every screen.
  const isTable = id === 'c7-break'
  return (
    <picture>
      {hasShape && (
        <>
          <source
            media="(max-height: 30rem) and (min-width: 36rem)"
            srcSet={asset(`/posters/${id}-${theme}-wide.webp`)}
          />
          <source
            media="(width < 26rem) and (min-aspect-ratio: 1/2)"
            srcSet={asset(`/posters/${id}-${theme}-small.webp`)}
          />
          <source
            media="(width < 64rem) and (min-aspect-ratio: 5/8)"
            srcSet={asset(`/posters/${id}-${theme}-tablet.webp`)}
          />
        </>
      )}
      {!isTable && (
        <source
          media={
            isWhole
              ? '(max-aspect-ratio: 1)'
              : isCard
                ? '(width < 36rem) and (max-aspect-ratio: 1)'
                : '(width < 64rem) and (max-aspect-ratio: 1)'
          }
          srcSet={asset(`/posters/${id}-${theme}-phone.webp`)}
        />
      )}
      <img
        src={asset(`/posters/${id}-${theme}.webp`)}
        alt=""
        data-still={loaded ? 'loaded' : ''}
        onLoad={() => setLoaded(true)}
        loading={id === 'c1' ? 'eager' : 'lazy'}
        onError={() => setMissing(true)}
        className={
          isTable
            ? 'break-still'
            : `absolute inset-0 -z-10 size-full object-cover ${isWhole || isScene ? '' : isCard ? 'min-[36rem]:object-[72%_50%]' : 'lg:object-[72%_50%]'}`
        }
      />
    </picture>
  )
}
