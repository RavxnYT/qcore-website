'use client'
import { Environment, Lightformer } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import { useCallback, useEffect, useRef, useState } from 'react'
import { CustomToneMapping, ShaderChunk, type Mesh, ShaderMaterial, type WebGLRenderer } from 'three'
import { bootStep, endBoot, isBooting } from '@/lib/boot'
import { TEST_MODE_ALLOWED, testMode } from '@/lib/test-mode'
import { useStage } from '@/stores/stage'
import { FrameDriver } from './FrameDriver'
import { installTestHook } from './test-hook'
import { Effects } from './post/Effects'
import { QUALITY_SETTINGS, type ActiveQuality } from './quality'
import { SceneManager } from './SceneManager'
import { GlSlot } from './slot'
import { BLEACH } from './shaders/common'
import { coreFieldFragment, coreFieldVertex, fieldVertex } from './shaders/s01-core-field'
import { overlayFragment } from './shaders/transition-overlay'
import { coversView, pick } from './uniforms'

// Without post effects each material finishes its own colour with the same function as the effect chain.
ShaderChunk.tonemapping_pars_fragment = ShaderChunk.tonemapping_pars_fragment.replace(
  'vec3 CustomToneMapping( vec3 color ) { return color; }',
  `${BLEACH}\nvec3 CustomToneMapping( vec3 color ) { return bleach( color * toneMappingExposure ); }`,
)

/** The only <Canvas> on the site (plan 13.1). It stays mounted while pages change behind the same background. */
export default function Stage({ quality }: { quality: ActiveQuality }) {
  const [attempt, setAttempt] = useState(0)
  const losses = useRef(0)
  const inUse = useRef(true)
  const settings = QUALITY_SETTINGS[quality]

  const onLive = useCallback(() => {
    const show = () => {
      endBoot()
      document.documentElement.dataset.stage = 'live'
      useStage.setState({ waiting: false, live: true })
    }
    // The outline closes first, then the 3D logo takes the place of the drawing.
    const wait = isBooting() ? 420 : 0
    bootStep('firstPicture')
    setTimeout(show, wait)
  }, [])

  useEffect(() => bootStep('engineLoaded'), [])

  const onCreated = useCallback(({ gl }: { gl: WebGLRenderer }) => {
    // Asking the driver for errors makes the page wait for it. Tests do it, visitors do not need it.
    gl.debug.checkShaderErrors = TEST_MODE_ALLOWED
    gl.domElement.addEventListener('webglcontextlost', (event) => {
      // Leaving on purpose also ends in a lost context. That is not a failure.
      if (!inUse.current) return
      event.preventDefault()
      delete document.documentElement.dataset.stage // the still images take over at once
      useStage.setState({ waiting: true, live: false })
      losses.current += 1
      // Try once more with a new canvas, then stay with the still images.
      if (losses.current === 1) setTimeout(() => setAttempt((value) => value + 1), 800)
      else useStage.getState().fail()
    })
  }, [])

  useEffect(() => {
    inUse.current = true
    return () => {
      inUse.current = false
      delete document.documentElement.dataset.stage
      useStage.setState({ waiting: false, live: false })
    }
  }, [])

  return (
    <Canvas
      key={attempt}
      frameloop="never"
      dpr={[1, testMode().freeze ? 2 : settings.dpr]}
      camera={{ fov: 35, position: [0, 0, 10], near: 0.02, far: 60 }}
      gl={{
        antialias: settings.antialias,
        alpha: false,
        stencil: false,
        powerPreference: 'high-performance',
        toneMapping: CustomToneMapping,
      }}
      style={{ pointerEvents: 'none' }}
      onCreated={(state) => {
        onCreated(state)
        installTestHook(state)
      }}
    >
      <FrameDriver quality={quality} onLive={onLive} />
      <CoreField />
      {/* Light bars like the chevrons on the storefront sign. Drawn once, no picture to download. */}
      <Environment frames={1} resolution={128} environmentIntensity={1.7}>
        <color attach="background" args={['#050806']} />
        {[-2, -1, 0, 1, 2].map((i) => (
          <Lightformer
            key={i}
            form="rect"
            intensity={5}
            color="#dfffe0"
            position={[i * 1.7, 2.6, 3]}
            rotation-z={0.5}
            scale={[0.16, 3.4, 1]}
          />
        ))}
        <Lightformer
          form="rect"
          intensity={1.6}
          color="#ffb14a"
          position={[-5, -1.5, 1]}
          rotation-y={1.4}
          scale={[4, 1.2, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.4}
          color="#38fc38"
          position={[5, 0, 1]}
          rotation-y={-1.4}
          scale={[4, 2.5, 1]}
        />
      </Environment>
      <SceneManager quality={quality} />
      <GlSlot.Out />
      <TransitionOverlay />
      {settings.post !== 'none' && <Effects key={settings.post} full={settings.post === 'full'} />}
    </Canvas>
  )
}

function useMaterial(create: () => ShaderMaterial) {
  const [material] = useState(create) // one material for the life of the canvas
  useEffect(() => () => material.dispose(), [material])
  return material
}

function CoreField() {
  const material = useMaterial(
    () =>
      new ShaderMaterial({
        vertexShader: fieldVertex,
        fragmentShader: coreFieldFragment,
        uniforms: pick(
          'uTime',
          'uPixelRatio',
          'uScroll',
          'uVelocity',
          'uTheme',
          'uMood',
          'uGlow',
          'uOctaves',
          'uResolution',
          'uPointer',
          'uAccent',
          'uBackground',
          'uTransition',
          'uHole',
        ),
        depthTest: false,
        depthWrite: false,
      }),
  )
  const mesh = useRef<Mesh>(null)
  useFrame(() => {
    if (mesh.current) mesh.current.visible = coversView.size === 0
  })
  return (
    <mesh ref={mesh} frustumCulled={false} renderOrder={-100} material={material}>
      <planeGeometry args={[2, 2, 64, 40]} />
    </mesh>
  )
}

function TransitionOverlay() {
  const material = useMaterial(
    () =>
      new ShaderMaterial({
        vertexShader: coreFieldVertex,
        fragmentShader: overlayFragment,
        uniforms: pick('uTime', 'uPixelRatio', 'uTheme', 'uResolution', 'uAccent', 'uTransition'),
        depthTest: false,
        depthWrite: false,
        transparent: true,
      }),
  )
  return (
    <mesh frustumCulled={false} renderOrder={100} material={material}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  )
}
