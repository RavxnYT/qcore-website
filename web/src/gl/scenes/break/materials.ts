import {
  Color,
  CustomBlending,
  Matrix4,
  OneFactor,
  OneMinusSrcAlphaFactor,
  ShaderMaterial,
  type Texture,
  Vector2,
  Vector3,
  Vector4,
} from 'three'
import {
  BALL_HEIGHT,
  breakBallFragment,
  breakBallVertex,
  clothFragment,
  clothVertex,
  groundFragment,
  groundVertex,
  spotFragment,
  spotVertex,
  tableFragment,
  tableVertex,
} from '../../shaders/break'
import { trailFragment, trailVertex } from '../../shaders/trails'
import { pick } from '../../uniforms'

export const BALLS = 16
/** Light of the trails: the usual colours of the balls, bright enough for a dark cloth. 0 is white, 8 is pale. */
const PAINT = [
  '#fff4dc',
  '#ffc62e',
  '#4f86ff',
  '#ff4b3a',
  '#a46bff',
  '#ff8a2e',
  '#2fe08a',
  '#ff5f7c',
  '#d9e6da',
]

/** Everything that changes from frame to frame. The materials share these objects. */
export const breakValues = () => ({
  uEye: { value: new Vector3() },
  uTop: { value: 1e9 },
  /** Size of the picture in its own pixels. */
  uBuffer: { value: new Vector2(1, 1) },
  uShow: { value: 1 },
  uBalls: { value: 1 },
  uCue: { value: new Matrix4() },
  uCueShow: { value: 1 },
  uBoxX: { value: new Vector4() },
  uBoxY: { value: new Vector2() },
  uHead: { value: new Float32Array(BALLS) },
  uStraight: { value: new Float32Array(BALLS) },
  uWidth: { value: 3 },
  uGlow: { value: 1 },
  uFade: { value: 1 },
  uReach: { value: 20 },
  uInk: { value: new Color() },
})

export function breakMaterials(values: ReturnType<typeof breakValues>, fields: Texture) {
  const lit = { ...pick('uTheme'), uEye: values.uEye, uShow: values.uShow, uTop: values.uTop }
  return {
    table: new ShaderMaterial({
      vertexShader: tableVertex,
      fragmentShader: tableFragment,
      uniforms: lit,
      transparent: true,
    }),
    cue: new ShaderMaterial({
      vertexShader: tableVertex,
      fragmentShader: tableFragment,
      defines: { CUE: 1 },
      uniforms: { ...lit, uShow: values.uCueShow, uCue: values.uCue },
      transparent: true,
    }),
    cloth: new ShaderMaterial({
      vertexShader: clothVertex,
      fragmentShader: clothFragment,
      uniforms: lit,
      transparent: true,
    }),
    ground: new ShaderMaterial({
      vertexShader: groundVertex,
      fragmentShader: groundFragment,
      uniforms: lit,
      transparent: true,
      depthWrite: false,
    }),
    spot: new ShaderMaterial({
      vertexShader: spotVertex,
      fragmentShader: spotFragment,
      uniforms: { uShow: values.uShow, uTop: values.uTop, uBalls: values.uBalls },
      transparent: true,
      depthWrite: false,
    }),
    ball: new ShaderMaterial({
      vertexShader: breakBallVertex,
      fragmentShader: breakBallFragment,
      uniforms: { ...lit, uBalls: { value: 1 }, uFields: { value: fields } },
      transparent: true,
    }),
    trail: new ShaderMaterial({
      vertexShader: trailVertex,
      fragmentShader: trailFragment,
      uniforms: {
        ...values,
        ...pick('uTheme', 'uResolution'),
        uHeight: { value: BALL_HEIGHT },
        uPaint: { value: Array.from({ length: BALLS }, (_, i) => new Color(PAINT[i > 8 ? i - 8 : i])) },
      },
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: CustomBlending,
      blendSrc: OneFactor,
      blendDst: OneMinusSrcAlphaFactor,
    }),
  }
}
