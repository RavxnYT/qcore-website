'use client'
import { useFrame } from '@react-three/fiber'
import { Bloom, ChromaticAberration, EffectComposer, Noise } from '@react-three/postprocessing'
import {
  BlendFunction,
  Effect,
  type ChromaticAberrationEffect,
  type EffectComposer as Composer,
} from 'postprocessing'
import { useEffect, useMemo, useRef } from 'react'
import { Uniform, Vector2, type WebGLRenderTarget } from 'three'
import { testMode } from '@/lib/test-mode'
import { BLEACH } from '../shaders/common'
import { fullView } from '../scenes/lounge/picture'
import { shared } from '../uniforms'

/** The same final colour step that the Low level runs inside each material, so levels match (plan M2-07). */
class BleachEffect extends Effect {
  constructor() {
    super(
      'BleachEffect',
      `${BLEACH}\nvoid mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) { outputColor = vec4(bleach(inputColor.rgb), inputColor.a); }`,
      {
        uniforms: new Map<string, Uniform>(),
      },
    )
  }
}

/** Only light brighter than the screen glows: LED strips, lamps and signs, never text or cards. */
export function Effects({ full }: { full: boolean }) {
  const bleach = useMemo(() => new BleachEffect(), [])
  const split = useRef<ChromaticAberrationEffect>(null)
  const offset = useMemo(() => new Vector2(), [])
  useEffect(() => () => bleach.dispose(), [bleach])
  useFrame(() => {
    // The colour split follows scroll speed and is zero when the page rests.
    const amount = Math.min(Math.abs(shared.uVelocity.value), 4) * 0.0005
    split.current?.offset.set(amount, amount * 0.4)
  })
  const composer = useRef<Composer>(null)
  const own = useRef<WebGLRenderTarget | null>(null)
  // Right before the effects are drawn (they have priority 1).
  useFrame(() => {
    const { current } = composer
    if (!current) return
    // Nobody reads the depth of these pictures, and copying it costs more than drawing the scene.
    current.inputBuffer.resolveDepthBuffer = false
    current.outputBuffer.resolveDepthBuffer = false
    // Inside the lounge its picture is the whole view: no second drawing, no second copy.
    const direct = fullView.target
    current.passes[0]!.enabled = !direct
    if (!direct) return
    own.current = current.inputBuffer
    current.inputBuffer = direct
  }, 0.9)
  useFrame(() => {
    if (composer.current && own.current) composer.current.inputBuffer = own.current
    own.current = null
  }, 1.1)
  const glow = (
    <Bloom mipmapBlur luminanceThreshold={1} luminanceSmoothing={0.12} intensity={0.85} radius={0.72} />
  )
  if (!full)
    return (
      <EffectComposer ref={composer} multisampling={2} autoClear={false}>
        {glow}
        <primitive object={bleach} />
      </EffectComposer>
    )
  return (
    <EffectComposer ref={composer} multisampling={4} autoClear={false}>
      {glow}
      <ChromaticAberration ref={split} offset={offset} radialModulation={false} modulationOffset={0} />
      <primitive object={bleach} />
      <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={testMode().freeze ? 0 : 0.1} />
    </EffectComposer>
  )
}
