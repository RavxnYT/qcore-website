'use client'
import { useFrame } from '@react-three/fiber'
import { useRef, useState } from 'react'
import type { Group } from 'three'
import { useModel } from '@/gl/loaders'
import { QUALITY_LEVELS, type ActiveQuality } from '@/gl/quality'
import { GlSlot } from '@/gl/slot'
import { holdForTest } from '@/gl/transitions/director'
import type { Direction, TransitionStyle } from '@/gl/transitions/shapes'
import { scrollState } from '@/motion/scroll-state'
import { useStage } from '@/stores/stage'

const chip =
  'min-h-11 border px-3 font-semibold capitalize aria-pressed:border-accent-ink aria-pressed:text-accent-ink'

/** The optimised sample model, drawn on the site's one canvas inside the box below. */
function SampleModel({ quality }: { quality: ActiveQuality }) {
  const { scene } = useModel('core-mark', quality)
  const group = useRef<Group>(null)
  useFrame(({ clock }) => {
    const box = scrollState.anchors['lab-model']
    if (!group.current || !box) return
    const { width, height } = scrollState.viewport
    const unit = 6.3066 / height
    group.current.position.set(
      (box.x + box.width / 2 - width / 2) * unit,
      (height / 2 - (box.y + box.height / 2 - scrollState.y)) * unit,
      0,
    )
    group.current.scale.setScalar(box.height * 0.8 * unit)
    group.current.rotation.y = clock.elapsedTime * 0.6
  })
  return (
    <group ref={group}>
      <primitive object={scene} />
    </group>
  )
}

export function StageLab() {
  const level = useStage((state) => state.level)
  const [style, setStyle] = useState<TransitionStyle>('wipe')
  const [direction, setDirection] = useState<Direction>(1)
  const [hidden, setHidden] = useState(0)
  const hold = (next: { style?: TransitionStyle; direction?: Direction; hidden?: number }) => {
    const value = { style, direction, hidden, ...next }
    setStyle(value.style)
    setDirection(value.direction)
    setHidden(value.hidden)
    holdForTest(value.style, value.hidden, value.direction)
  }
  return (
    <section className="grid gap-8">
      <h2>3D engine</h2>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Quality level">
        {QUALITY_LEVELS.map((value) => (
          <button
            key={value}
            type="button"
            className={chip}
            aria-pressed={level === value}
            onClick={() => useStage.getState().force(value)}
          >
            {value}
          </button>
        ))}
      </div>
      <div className="grid gap-3 border bg-surface p-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Transition">
          {(['wipe', 'portal', 'glitch'] as const).map((value) => (
            <button
              key={value}
              type="button"
              className={chip}
              aria-pressed={style === value}
              onClick={() => hold({ style: value })}
            >
              {value}
            </button>
          ))}
          <button
            type="button"
            className={chip}
            aria-pressed={direction === -1}
            onClick={() => hold({ direction: direction === 1 ? -1 : 1 })}
          >
            Entrance
          </button>
        </div>
        <label className="grid gap-1">
          Hidden: {Math.round(hidden * 100)}%
          <input
            type="range"
            min={0}
            max={0.95}
            step={0.01}
            value={hidden}
            onChange={(event) => hold({ hidden: Number(event.target.value) })}
            onKeyUp={(event) => event.key === 'Escape' && hold({ hidden: 0 })}
          />
        </label>
        <button type="button" className={chip} onClick={() => hold({ hidden: 0 })}>
          Show the page again
        </button>
      </div>
      <div data-gl-anchor="lab-model" className="h-72 border" role="img" aria-label="Sample 3D model" />
      {level && level !== 'off' && (
        <GlSlot.In>
          <SampleModel quality={level} />
        </GlSlot.In>
      )}
    </section>
  )
}
