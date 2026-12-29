import { Color, DoubleSide, Matrix4, ShaderMaterial, Vector2, Vector3 } from 'three'
import { BRAND_GREEN } from '@/components/brand/logo-paths'
import {
  floorFragment,
  floorVertex,
  glassFragment,
  hologramFragment,
  hologramVertex,
  rigFragment,
  rigVertex,
} from '../../shaders/s09-rig'
import { pick } from '../../uniforms'
import { TONES, type Tone } from './assembly'

/** Colour, roughness, metalness. */
const LOOK: Record<Tone, [color: string, rough: number, metal: number]> = {
  shell: ['#1b211e', 0.4, 0.2],
  inner: ['#0a0d0b', 0.7, 0],
  metal: ['#7d8782', 0.3, 1],
  board: ['#0e2118', 0.5, 0],
  plastic: ['#141815', 0.5, 0],
  gold: ['#d9a441', 0.28, 1],
  rubber: ['#0a0c0b', 0.62, 0],
  chip: ['#0a0b0b', 0.34, 0],
  print: ['#aab5ae', 0.7, 0],
  blade: ['#1b211d', 0.36, 0],
  fins: ['#5d6862', 0.4, 0.85],
  led: ['#000000', 0.4, 0],
  mark: ['#000000', 0.4, 0],
}

/** Values that all parts share. They are written once per frame. */
export const rigUniforms = () => ({
  ...pick('uTime', 'uMode', 'uPointer', 'uAccent', 'uTransition'),
  uPower: { value: 0 },
  uStudio: { value: 0 },
  uScanAt: { value: 1 },
  uScanOn: { value: 0 },
  uSpin: { value: 0 },
  /** xy = place of the pointer light in the world, z = strength. */
  uSpot: { value: new Vector3(0, 0, 1) },
  uBrand: { value: new Color(BRAND_GREEN) },
  uPaint: { value: TONES.map((tone) => new Color(LOOK[tone][0])) },
  uSurface: { value: TONES.map((tone) => new Vector2(LOOK[tone][1], LOOK[tone][2])) },
})
type Shared = ReturnType<typeof rigUniforms>

/** `home` leads from the space of the part to the space of the closed PC. */
export const partMaterial = (shared: Shared, home: Matrix4, { shell = false } = {}) =>
  new ShaderMaterial({
    vertexShader: rigVertex,
    fragmentShader: rigFragment,
    uniforms: {
      ...shared,
      uHome: { value: home },
      uApart: { value: 0 },
      uShell: { value: shell ? 1 : 0 },
      /** The part lights up when the line of its name touches it. */
      uTouched: { value: 0 },
    },
    side: DoubleSide,
  })

export const glassMaterial = (shared: Shared) =>
  new ShaderMaterial({
    vertexShader: rigVertex,
    fragmentShader: glassFragment,
    uniforms: { ...shared, uHome: { value: new Matrix4() }, uFade: { value: 1 } },
    transparent: true,
    depthWrite: false,
  })
export const hologramMaterial = (shared: Shared) =>
  new ShaderMaterial({
    vertexShader: hologramVertex,
    fragmentShader: hologramFragment,
    uniforms: { ...shared, uFade: { value: 0.3 } },
    transparent: true,
    depthWrite: false,
  })
export const floorMaterial = (shared: Shared) =>
  new ShaderMaterial({
    vertexShader: floorVertex,
    fragmentShader: floorFragment,
    uniforms: { ...shared, uFade: { value: 1 } },
    transparent: true,
    depthWrite: false,
  })
