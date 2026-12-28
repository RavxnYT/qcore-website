'use client'
import { useThree } from '@react-three/fiber'
import { easing } from 'maath'
import { useEffect } from 'react'
import { Color } from 'three'
import { accentForHue, BRAND_ACCENT } from '@/lib/color'
import { testMode } from '@/lib/test-mode'
import { CHAPTERS } from '@/motion/chapters'
import { onFrame } from '@/motion/scroll-engine'
import { chapterBlend, chapterProgress, scrollState } from '@/motion/scroll-state'
import { RGB_MODES, useLighting } from '@/stores/lighting'
import { useStage } from '@/stores/stage'
import { FrameMonitor, PARTICLES, QUALITY_SETTINGS, type ActiveQuality } from './quality'
import { scenesReady } from './scene-registry'
import { prepareShapes } from './scenes/shapes/points'
import { transitionState } from './transitions/director'
import { shared } from './uniforms'
import { isPreparing, prepareNext } from './warm-up'

const BACKGROUNDS = Object.fromEntries(
  CHAPTERS.map(({ id, background }) => [
    id,
    {
      night: new Color(background.night),
      day: new Color(background.day),
      mood: background.mood,
      glow: background.glow ?? 1,
    },
  ]),
)
const from = new Color()
const to = new Color()
const accent = new Color()
/** Seconds without scrolling or pointer movement before drawing slows down to save power. */
const IDLE_AFTER = 30
const FROZEN_TIME = 12

/** Set by the scene manager while a scene loads, because the first frames are always slow. */
export const monitor = { settle: () => {} }

/**
 * Draws the canvas from the one scroll clock, so 3D and page always show the same scroll position.
 * R3F's own loop is switched off (frameloop="never").
 */
export function FrameDriver({ quality, onLive }: { quality: ActiveQuality; onLive: () => void }) {
  const advance = useThree((state) => state.advance)
  const gl = useThree((state) => state.gl)

  useEffect(() => {
    const { freeze } = testMode()
    const watch = new FrameMonitor(matchMedia('(pointer: coarse)').matches ? 28 : 45)
    monitor.settle = () => watch.settle()
    const shown = () => watch.settle()
    document.addEventListener('visibilitychange', shown)
    let frames = 0
    let skipped = false
    let shapesLeft = true
    let impatience = 0
    let theme = useLighting.getState().theme === 'day' ? 1 : 0
    shared.uTheme.value = theme
    shared.uOctaves.value = QUALITY_SETTINGS[quality].octaves

    const stop = onFrame((time, delta) => {
      if (document.hidden || scrollState.covered) return
      const { viewport, pointer, velocity, y, chapters } = scrollState
      const lighting = useLighting.getState()
      const step = Math.min(delta, 0.1)
      const follow = (object: object, key: string, target: number, smooth: number) => {
        if (freeze) Object.assign(object, { [key]: target })
        else easing.damp(object as Record<string, number>, key, target, smooth, step)
      }

      shared.uTime.value = freeze ? FROZEN_TIME : time
      shared.uTransition.value.set(transitionState.style, transitionState.hidden, transitionState.direction)
      shared.uResolution.value.set(viewport.width, viewport.height)
      shared.uPixelRatio.value = gl.getPixelRatio()
      shared.uScroll.value = y / viewport.height
      shared.uVelocity.value = freeze ? 0 : velocity
      shared.uHole.value.set(0, 0, 0, 0)
      shared.uMode.value = RGB_MODES.indexOf(lighting.mode)
      follow(shared.uPointer.value, 'x', freeze ? 0 : pointer.x, 0.15)
      follow(shared.uPointer.value, 'y', freeze ? 0 : pointer.y, 0.15)

      theme = lighting.theme === 'day' ? 1 : 0
      follow(shared.uTheme, 'value', theme, 0.35)
      accent.set(lighting.hue === null ? BRAND_ACCENT.night : accentForHue(lighting.hue).night)
      if (freeze) shared.uAccent.value.copy(accent)
      else easing.dampC(shared.uAccent.value, accent, 0.12, step)

      // The background is a pure function of the scroll position, so it plays backwards exactly.
      const blend = chapterBlend(chapters, y, viewport.height)
      const current = BACKGROUNDS[blend?.current ?? 'c1']!
      const next = BACKGROUNDS[blend?.next ?? blend?.current ?? 'c1']!
      const mix = blend?.mix ?? 0
      from.lerpColors(current.night, current.day, shared.uTheme.value)
      to.lerpColors(next.night, next.day, shared.uTheme.value)
      shared.uBackground.value.lerpColors(from, to, mix)
      const mood =
        current.mood[0] + (current.mood[1] - current.mood[0]) * chapterProgress(blend?.current ?? 'c1')
      shared.uMood.value = mood + (next.mood[0] - mood) * mix
      shared.uGlow.value = current.glow + (next.glow - current.glow) * mix

      // Nothing moves except slow light: draw every second frame.
      const idle = !freeze && time - scrollState.lastInput > IDLE_AFTER && shared.uTransition.value.x === 0
      skipped = idle && !skipped
      if (skipped) return

      // Objects that nobody has seen yet are prepared while the loading drawing is still there, or in a moment
      // without scrolling. After a while it has to happen anyway, or they would be missing.
      const quiet = Math.abs(velocity) < 0.02
      if (isPreparing()) {
        impatience += delta
        if (frames < 3) prepareNext(3)
        else if (quiet || impatience > 2) prepareNext()
      } else {
        impatience = 0
        if (frames === 3 && shapesLeft && quiet) shapesLeft = prepareShapes(PARTICLES[quality])
      }
      advance(time)
      // Shown only when the scenes of this place in the page are loaded and really drawn.
      if (frames < 3 && scrollState.measured && scenesReady() && ++frames === 3) onLive()

      const tooSlow = idle || freeze ? null : watch.frame(delta)
      if (tooSlow !== null) {
        watch.settle(3)
        useStage.getState().slowDown(tooSlow)
      }
    })
    return () => {
      stop()
      document.removeEventListener('visibilitychange', shown)
      monitor.settle = () => {}
    }
  }, [advance, gl, onLive, quality])

  return null
}
