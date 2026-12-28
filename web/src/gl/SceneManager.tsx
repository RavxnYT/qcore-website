'use client'
import { useFrame } from '@react-three/fiber'
import {
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type LazyExoticComponent,
} from 'react'
import { bootStep } from '@/lib/boot'
import type { ChapterId } from '@/motion/chapters'
import { chapterProgress, scrollState } from '@/motion/scroll-state'
import { useStage } from '@/stores/stage'
import { monitor } from './FrameDriver'
import { QUALITY_SETTINGS, type ActiveQuality } from './quality'
import { mountedScenes, preparedScenes, scenesFor, scenesReady } from './scene-registry'
import type { SceneProps } from './scenes/types'
import { smallPicture, warmUp } from './warm-up'

type SceneComponent = LazyExoticComponent<ComponentType<SceneProps>>
/** For scenes that build many shapes. They do it in small steps before they are shown, see scenes/stock.ts. */
const inSteps = (load: () => Promise<{ default: ComponentType<SceneProps>; prepare: () => Promise<void> }>) =>
  lazy(async () => {
    const scene = await load()
    await scene.prepare()
    return scene
  })
/** Each scene is a separate download. */
const SCENES: Partial<Record<ChapterId, SceneComponent>> = {
  c1: lazy(() => import('./scenes/c1-monitor')),
  c2: lazy(() => import('./scenes/lounge/LoungeScene')),
  c3: lazy(() => import('./scenes/c3-shapes')),
  c4: lazy(() => import('./scenes/c4-cards')),
  c5: inSteps(() => import('./scenes/c5-rig')),
  c6: lazy(() => import('./scenes/c6-arena')),
  c7: inSteps(() => import('./scenes/c7-break')),
  c11: lazy(() => import('./scenes/c11-exit')),
}
const velocity = () => scrollState.velocity
const progressOf = Object.fromEntries(
  Object.keys(SCENES).map((id) => [id, () => chapterProgress(id as ChapterId)]),
)

/** Loads the scenes near the screen and removes the rest. Removing a scene frees its graphics memory. */
export function SceneManager({ quality }: { quality: ActiveQuality }) {
  const near = useStage((state) => state.near)
  return scenesFor(near).map((id) => {
    const Scene = SCENES[id]!
    return (
      <Suspense key={id} fallback={null}>
        <Scene progress={progressOf[id]!} velocity={velocity} quality={quality} />
        <Mounted id={id} quality={quality} />
      </Suspense>
    )
  })
}

function Mounted({ id, quality }: { id: ChapterId; quality: ActiveQuality }) {
  const warm = useRef<string | null>(null)
  const [picture] = useState(() => smallPicture(quality === 'high' ? 4 : 2))
  useEffect(() => () => picture.dispose(), [picture])
  useFrame(({ gl, scene, camera }) => {
    if (warm.current === quality || !scene.environment) return
    warm.current = quality
    // With effects the scene is drawn into a picture first, without them directly on the screen.
    preparedScenes.delete(id)
    const target = QUALITY_SETTINGS[quality].post === 'none' ? null : picture
    void warmUp(gl, scene, camera, target, { chapters: true }).then(() => {
      if (mountedScenes.has(id)) preparedScenes.add(id)
    })
  })
  useEffect(() => {
    mountedScenes.add(id)
    if (scenesReady()) bootStep('scenesLoaded')
    monitor.settle()
    return () => {
      mountedScenes.delete(id)
      preparedScenes.delete(id)
    }
  }, [id])
  return null
}
