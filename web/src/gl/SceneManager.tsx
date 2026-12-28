'use client'
import { useFrame } from '@react-three/fiber'
import {
  lazy,
  memo,
  Suspense,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentType,
  type LazyExoticComponent,
} from 'react'
import { bootStep } from '@/lib/boot'
import type { ChapterId } from '@/motion/chapters'
import { chapterProgress, scrollState } from '@/motion/scroll-state'
import { useStage } from '@/stores/stage'
import { monitor } from './FrameDriver'
import { QUALITY_SETTINGS, type ActiveQuality } from './quality'
import { mountedScenes, preparedScenes, SCENE_FOR, scenesFor, scenesReady } from './scene-registry'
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
  c8: inSteps(() => import('./scenes/c8-trophy')),
  c11: lazy(() => import('./scenes/c11-exit')),
}
const velocity = () => scrollState.velocity
const progressOf = Object.fromEntries(
  Object.keys(SCENES).map((id) => [id, () => chapterProgress(id as ChapterId)]),
)

/**
 * Scenes whose programs are being built right now. Such a scene is removed only afterwards, even if the visitor has long
 * gone on. Otherwise the browser asks for programs that no longer exist and fills the console with errors.
 */
const building = {
  ids: '',
  listeners: new Set<() => void>(),
  set(id: ChapterId, active: boolean) {
    const others = building.ids.split(' ').filter((other) => other && other !== id)
    building.ids = [...others, ...(active ? [id] : [])].join(' ')
    building.listeners.forEach((listener) => listener())
  },
}
const subscribe = (listener: () => void) => {
  building.listeners.add(listener)
  return () => void building.listeners.delete(listener)
}

/** Loads the scenes near the screen and removes the rest. Removing a scene frees its graphics memory. */
export function SceneManager({ quality }: { quality: ActiveQuality }) {
  const near = useStage((state) => state.near)
  const unfinished = useSyncExternalStore(subscribe, () => building.ids)
  const wanted = scenesFor(near)
  return SCENE_FOR.map(({ id }) => id)
    .filter((id) => wanted.includes(id) || unfinished.split(' ').includes(id))
    .map((id) => <OneScene key={id} id={id} quality={quality} />)
}
const OneScene = memo(function OneScene({ id, quality }: { id: ChapterId; quality: ActiveQuality }) {
  const Scene = SCENES[id]!
  return (
    <Suspense fallback={null}>
      <Scene progress={progressOf[id]!} velocity={velocity} quality={quality} />
      <Mounted id={id} quality={quality} />
    </Suspense>
  )
})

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
    building.set(id, true)
    const onBuilt = () => building.set(id, false)
    void warmUp(gl, scene, camera, target, { chapters: true, onBuilt }).then(() => {
      if (mountedScenes.has(id)) preparedScenes.add(id)
    })
  })
  useEffect(() => {
    mountedScenes.add(id)
    if (scenesReady()) bootStep('scenesLoaded')
    monitor.settle()
    return () => {
      building.set(id, false)
      mountedScenes.delete(id)
      preparedScenes.delete(id)
    }
  }, [id])
  return null
}
