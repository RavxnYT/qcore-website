'use client'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import { MathUtils, type Mesh, type PerspectiveCamera, type ShaderMaterial, Vector2 } from 'three'
import { testMode } from '@/lib/test-mode'
import { cardCut, cardRoom, cardsOnPage, cardTap } from '@/motion/branch-cards-state'
import { scrollState } from '@/motion/scroll-state'
import { preparedScenes } from '../scene-registry'
import { shared } from '../uniforms'
import { cardMaterial, usePhotos } from './cards/materials'
import { markTexture } from './cards/mark-texture'
import { Ripple } from './cards/ripple'
import { cardsAt, isSeen, poseOf } from './cards/timeline'
import type { SceneProps } from './types'

const IN_PLACE = { entered: 1, covered: 0 }

/** C4: pictures of the branch cards. Texts and buttons are on the page, see motion/branch-cards.ts. */
export default function CardsScene({ progress }: SceneProps) {
  const gl = useThree((state) => state.gl)
  const [items] = useState(cardsOnPage)
  const planes = useRef<Array<Mesh | null>>([])
  const water = useRef<Ripple | null>(null)
  const drawn = useRef(0)
  /** Where the pointer was in the last frame, and the card that has water on it. */
  const last = useRef({ x: 0, y: 0, card: -1 })
  const photoOf = usePhotos()
  const mark = markTexture()
  const materials = useMemo(() => items.map(({ art }) => cardMaterial(art, mark)), [items, mark])
  // Frees the graphics memory. The picture itself stays for the next time.
  useEffect(() => () => mark.dispose(), [mark])
  useEffect(() => () => materials.forEach((material) => material.dispose()), [materials])
  useEffect(
    () => () => {
      water.current?.dispose()
      water.current = null
      drawn.current = 0
      delete document.documentElement.dataset.cards
    },
    [],
  )

  /** Water on the card in front, while it stands still and the pointer is on it. */
  const wet = (i: number, material: ShaderMaterial, box: DOMRectLike, delta: number, screen: Vector2) => {
    const ripple = (water.current ??= new Ripple(gl))
    const { pointer, pointerSeen } = scrollState
    const tap = cardTap.at
    const x = tap?.x ?? ((pointer.x + 1) / 2) * screen.x
    const y = tap?.y ?? ((1 - pointer.y) / 2) * screen.y
    const [u, v] = [(x - box.x) / box.width, 1 - (y - box.y) / box.height]
    if (u > 0 && u < 1 && v > 0 && v < 1 && (tap || pointerSeen) && !testMode().freeze) {
      const before = last.current
      if (before.card !== i) ripple.clear(gl)
      ripple.resize(box.width / box.height)
      const way = Math.hypot(x - before.x, y - before.y)
      if (tap) ripple.drop(u, v, 0.55)
      else if (way > 1 && before.card === i) ripple.drop(u, v, Math.min(0.12, way * 0.004))
      last.current = { x, y, card: i }
    }
    cardTap.at = null
    if (!ripple.active || last.current.card !== i) return
    ripple.update(gl, delta)
    material.uniforms.uRippleOn!.value = 1
    material.uniforms.uRipple!.value = ripple.texture
    material.uniforms.uRippleCell!.value.copy(ripple.cell)
  }

  useFrame(({ camera, size }, delta) => {
    planes.current.forEach((plane) => plane && (plane.visible = false))
    const span = scrollState.chapters.find(({ id }) => id === 'c4')
    if (!span || !preparedScenes.has('c4')) return
    const { y } = scrollState
    // How far the whole stack is above or below its pinned place.
    const shift = span.pinned ? Math.max(0, span.start - y) + Math.min(0, span.end - y) : -y
    const states = span.pinned ? cardsAt(progress(), items.length) : null
    const { fov } = camera as PerspectiveCamera
    const unit = (2 * Math.tan(MathUtils.degToRad(fov) / 2) * camera.position.z) / size.height
    let used = 0
    let before: ShaderMaterial | null = null

    items.forEach((item, i) => {
      const box = scrollState.anchors[`c4-card-${i}`]
      const plane = planes.current[i]
      const state = states?.[i] ?? IN_PLACE
      if (!box || !plane || !isSeen(state)) return
      const pose = poseOf(state, size.height)
      const top = box.y + shift + pose.y
      if (top > size.height || top + box.height < 0) return
      used += 1
      plane.visible = true
      plane.position.set(
        (box.x + box.width / 2 - size.width / 2) * unit,
        (size.height / 2 - top - box.height / 2) * unit,
        0,
      )
      plane.rotation.x = -pose.tilt
      plane.scale.set(box.width * unit * pose.scale, box.height * unit * pose.scale, 1)
      const material = materials[i]!
      material.uniforms.uSize!.value.set(box.width, box.height)
      material.uniforms.uCut!.value = cardCut(box.width)
      material.uniforms.uDim!.value = pose.dim
      const room = cardRoom.at[i]
      // The text follows the address bar down, so the middle of the room above it is half as far down.
      const drop = scrollState.drop / 2 / box.height
      if (room)
        material.uniforms.uSign!.value.set(0.5 - room.middle - drop, Math.min(0.19, room.height * 0.9))
      const photo = item.photo ? photoOf(item.photo) : null
      material.uniforms.uPhoto!.value = photo?.texture ?? null
      material.uniforms.uPhotoShape!.value = photo?.shape ?? 0
      material.uniforms.uRippleOn!.value = 0
      material.uniforms.uCoveredBelow!.value = 0
      // The card in front is never tilted. What lies behind it, apart from its cut corners, is not drawn.
      const cut = cardCut(box.width) * 0.6 + 2
      if (span.pinned && before) before.uniforms.uCoveredBelow!.value = size.height - top - cut
      if (span.pinned && !pose.tilt)
        shared.uHole.value.set(
          box.x + 2,
          size.height - top - box.height + cut,
          box.x + box.width - 2,
          size.height - top - cut,
        )
      before = material
      if (pose.y < 1 && state.covered < 0.02)
        wet(i, material, { ...box, y: top }, delta, screen.set(size.width, size.height))
    })
    // Until now the page showed plain cards, see .branch-card::before.
    if (used && ++drawn.current === 2) document.documentElement.dataset.cards = 'live'
  })

  return materials.map((material, i) => (
    <mesh
      key={material.uuid}
      ref={(mesh) => void (planes.current[i] = mesh)}
      material={material}
      visible={false}
      frustumCulled={false}
      renderOrder={30 + i}
    >
      <planeGeometry />
    </mesh>
  ))
}

const screen = new Vector2()
type DOMRectLike = { x: number; y: number; width: number; height: number }
