'use client'
import { useFrame } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import {
  Color,
  Euler,
  type Group,
  type InstancedMesh,
  MathUtils,
  Matrix4,
  type Mesh,
  type PerspectiveCamera,
  PlaneGeometry,
  Quaternion,
  Vector3,
} from 'three'
import { BRACKET_BOX, BRACKET_LINES, BRACKET_STROKE } from '@/lib/bracket-lines'
import { accentForHue, BRAND_ACCENT } from '@/lib/color'
import { testMode } from '@/lib/test-mode'
import { bracketLines, isLampBracket } from '@/motion/bracket-lines'
import { scrollState } from '@/motion/scroll-state'
import { useLighting } from '@/stores/lighting'
import { shared } from '../uniforms'
import { smoothstep } from './desk/path'
import { ballFields } from './lounge/ball-fields'
import { BALL, TABLE } from './lounge/plan'
import { ballGeometry, breakStock, startTurns } from './break/model'
import { BALLS, breakMaterials, breakValues } from './break/materials'
import { placeCue, placeTable, Rolling, screenToTable } from './break/pose'
import { cueAt, shotAt, STILL, straightAt, tableAt, timeAt } from './break/timeline'
import { LINE_OF } from './break/trails'
import { useOwned } from './parts'
import type { SceneProps } from './types'

const LAMP_INK = { night: '#ffb14a', day: '#8a4b00' }

/** Radius of the 8 at the end, in units of the bracket. */
const WINNER = 34

const euler = new Euler()
const facing = new Quaternion()
const tip = new Quaternion()
const toEye = new Vector3()
const UP = new Vector3(0, 1, 0)
const place = new Vector3()
const turned = new Quaternion()
const size = new Vector3()
const matrix = new Matrix4()
const day = new Color()

/** Called by the scene manager before the scene is shown for the first time. */
export const prepare = () => breakStock.prepare()

/** C7: the break. Fifteen balls draw trails of light, which straighten into the fifteen lines of a bracket. */
export default function BreakScene({ progress, quality }: SceneProps) {
  const group = useRef<Group>(null)
  const table = useRef<Group>(null)
  const cueMesh = useRef<Mesh>(null)
  const balls = useRef<InstancedMesh>(null)
  const spots = useRef<InstancedMesh>(null)
  const lines = useRef<Mesh>(null)

  const [values] = useState(breakValues)
  const [rolling] = useState(() => new Rolling(startTurns()))
  const [fields] = useState(ballFields)
  useEffect(() => () => fields.dispose(), [fields])
  useEffect(() => () => bracketLines(null), [])

  const geometry = {
    wood: useOwned(() => breakStock.get('wood')),
    details: useOwned(() => breakStock.get('details')),
    cue: useOwned(() => breakStock.get('cue')),
    trails: useOwned(() => breakStock.get('trails')),
    cloth: useOwned(() =>
      new PlaneGeometry(TABLE.playLength, TABLE.playWidth)
        .rotateX(-Math.PI / 2)
        .translate(0, TABLE.height + 0.0006, 0),
    ),
    ground: useOwned(() =>
      new PlaneGeometry(TABLE.length + 1.4, TABLE.width + 1.4).rotateX(-Math.PI / 2).translate(0, 0.35, 0),
    ),
    spot: useOwned(() => new PlaneGeometry(1, 1).rotateX(-Math.PI / 2)),
  }
  const [ballShape] = useState(() => ballGeometry(quality))
  useEffect(() => () => ballShape.dispose(), [ballShape])

  const [material] = useState(() => breakMaterials(values, fields))
  useEffect(() => () => Object.values(material).forEach((one) => one.dispose()), [material])

  useFrame(({ camera: site, gl }) => {
    const root = group.current
    if (!root || !table.current || !cueMesh.current || !balls.current || !spots.current || !lines.current)
      return
    const camera = site as PerspectiveCamera
    const span = scrollState.chapters.find(({ id }) => id === 'c7')
    const { y, viewport, anchors } = scrollState
    const { width, height, free } = viewport
    const before = span ? MathUtils.clamp((span.start - y) / height, 0, 1) : 1
    const after = span ? Math.max(0, y - span.end) : height
    // On wide screens the lines wait at their place until the bracket of the next chapter arrives below them.
    const box = anchors['c7-bracket']
    const next = width >= 1024 ? anchors['c8-bracket'] : undefined
    const waits = !!(span?.pinned && box && next)
    // Inside a pinned chapter a place is measured from its screen.
    const following = scrollState.chapters.find(({ id }) => id === 'c8')
    const distance = waits ? next.y + (next.fixed ? (following?.top ?? 0) : 0) - y - box.y : 0
    root.visible = !!span?.pinned && !!box && before < 1 && (waits ? distance > 0 : after < height)
    bracketLines(waits ? (distance > 0 ? 'wait' : 'here') : null)
    if (!root.visible || !box) return

    const p = progress()
    const { freeze } = testMode()
    const text = anchors['c7-intro']
    const shot = shotAt(p, width, height, free, text?.fixed ? text.y : undefined)
    // The pointer moves the head a little, as long as there is something to look around.
    const look = freeze ? 0 : 1 - smoothstep(0.3, 0.5, p)
    shot.yaw -= shared.uPointer.value.x * 0.07 * look
    shot.pitch -= shared.uPointer.value.y * 0.04 * look
    shot.up += (after - scrollState.drop / 2) / height - before
    placeTable(root.matrix, camera, shot)
    root.matrixWorldNeedsUpdate = true

    const view = screenToTable(root.matrix, camera, width, height)
    values.uEye.value.copy(view.eye)
    const buffer = gl.getDrawingBufferSize(values.uBuffer.value)
    values.uTop.value = before > 0 ? (1 - before) * buffer.y : 1e9
    // The corner of the bracket on the table, and what one unit to the right and down means there.
    const top = box.y - (waits ? 0 : after) - before * height
    const corner = view.at(box.x, top)
    const right = view.at(box.x + box.width, top)
    const down = view.at(box.x, top + box.height)
    const { uBoxX, uBoxY, uHead, uStraight } = values
    uBoxX.value.set(corner.x, corner.z, right.x - corner.x, right.z - corner.z)
    uBoxX.value.z /= BRACKET_BOX.width
    uBoxX.value.w /= BRACKET_BOX.width
    uBoxY.value.set(down.x - corner.x, down.z - corner.z).divideScalar(BRACKET_BOX.height)

    const time = timeAt(p)
    const show = tableAt(p)
    values.uShow.value = show
    values.uBalls.value = 1 - smoothstep(0.655, 0.69, p)
    table.current.visible = show > 0
    spots.current.visible = values.uBalls.value > 0
    // The 8 makes room for the prize, which arrives with the next chapter.
    const leaving = waits ? smoothstep(height * 0.1, height * 0.45, distance) : 1
    for (let i = 0; i < BALLS; i++) {
      uHead.value[i] = rolling.at(i, time, place, turned)
      const line = LINE_OF[i]
      let shrink = 1 - show
      if (line !== null && line !== undefined) {
        const { round, points } = BRACKET_LINES[line]!
        const first = BRACKET_LINES.findIndex((other) => other.round === round)
        const straight = straightAt(p, round, (line - first) / Math.max(1, 8 / 2 ** round - 1))
        uStraight.value[i] = straight
        // The ball rides at the end of its line until the light has taken its place.
        const [u, v] = points.at(-1)!
        const { x, y: z, z: ux, w: uz } = uBoxX.value
        place.x += (x + ux * u + uBoxY.value.x * v - place.x) * straight
        place.z += (z + uz * u + uBoxY.value.y * v - place.z) * straight
        shrink = smoothstep(0.1, 0.8, straight)
        if (i === 8) {
          // The 8 stays at the end of the line of the winner, larger and with its number on top.
          const grown = smoothstep(0.1, 1, straight)
          const radius = Math.hypot(ux, uz) * WINNER
          place.x += ux * WINNER * grown
          place.z += uz * WINNER * grown
          facing.setFromEuler(euler.set(-Math.PI / 2, width < height ? -Math.PI / 2 : 0, 0, 'YXZ'))
          // Straight at the visitor, also at the side of the screen.
          toEye.subVectors(view.eye, place).normalize()
          turned.slerp(facing.premultiply(tip.setFromUnitVectors(UP, toEye)), grown)
          shrink = 1 - MathUtils.lerp(1, (radius / BALL) * leaving, grown)
        }
      }
      balls.current.setMatrixAt(i, matrix.compose(place, turned, size.setScalar(1 - shrink)))
      spots.current.setMatrixAt(i, matrix.makeTranslation(place))
    }
    balls.current.instanceMatrix.needsUpdate = true
    spots.current.instanceMatrix.needsUpdate = true
    // Balls that have left the cloth fly over the frame of the table.
    material.ball.depthTest = p < 0.665

    const cue = cueAt(p)
    // Before the shot the cue is never quite still.
    if (!freeze && p < 0.03)
      cue.gap += (1 + Math.sin(shared.uTime.value * 2.3)) * 0.011 * smoothstep(0.03, 0.01, p)
    placeCue(values.uCue.value, cue)
    values.uCueShow.value = cue.shown
    cueMesh.current.visible = cue.shown > 0

    lines.current.visible = time > 0
    const settled = smoothstep(STILL + 0.1, 0.88, p)
    const drawn = (box.width / BRACKET_BOX.width) * BRACKET_STROKE
    values.uWidth.value = MathUtils.lerp(
      MathUtils.clamp(width / 520, 1.7, 3),
      next ? drawn : Math.max(2, drawn),
      settled,
    )
    // Without its glow the line looks exactly like the drawn one that takes over.
    values.uGlow.value = waits ? smoothstep(0, height * 0.3, distance) : 1
    values.uReach.value = values.uWidth.value * 6
    values.uFade.value = 0.75 * show
    const { hue } = useLighting.getState()
    const ink = isLampBracket() ? LAMP_INK : hue === null ? BRAND_ACCENT : accentForHue(hue)
    values.uInk.value.set(ink.night).lerp(day.set(ink.day), shared.uTheme.value)
  })

  return (
    <group ref={group} visible={false} matrixAutoUpdate={false}>
      <group ref={table}>
        <mesh geometry={geometry.ground} material={material.ground} renderOrder={-30} />
        {/* From the top down: while the table fades, nothing shines through from below. */}
        <mesh geometry={geometry.details} material={material.table} renderOrder={-21} />
        <mesh geometry={geometry.wood} material={material.table} renderOrder={-20} />
        <mesh geometry={geometry.cloth} material={material.cloth} renderOrder={-19} />
      </group>
      <instancedMesh
        ref={spots}
        args={[geometry.spot, material.spot, BALLS]}
        renderOrder={-18}
        frustumCulled={false}
      />
      <mesh
        ref={lines}
        geometry={geometry.trails}
        material={material.trail}
        renderOrder={-10}
        frustumCulled={false}
      />
      <instancedMesh
        ref={balls}
        args={[ballShape, material.ball, BALLS]}
        renderOrder={-5}
        frustumCulled={false}
      />
      <mesh
        ref={cueMesh}
        geometry={geometry.cue}
        material={material.cue}
        renderOrder={-4}
        frustumCulled={false}
      />
    </group>
  )
}
