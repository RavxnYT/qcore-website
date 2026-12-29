'use client'
import { useFrame } from '@react-three/fiber'
import { useEffect, useState } from 'react'
import {
  BufferAttribute,
  type BufferGeometry,
  Matrix4,
  MeshStandardMaterial,
  Object3D,
  type Scene,
  type ShaderMaterial,
} from 'three'

/**
 * Three.js uses envMapIntensity only for a reflection picture that belongs to the material itself, not for the
 * one of the scene. Without this every object would mirror the room at full strength.
 */
export function reflectRoom(material: MeshStandardMaterial, scene: Scene) {
  if (material.envMap === scene.environment) return
  material.envMap = scene.environment
  material.needsUpdate = true
}

/** A plain material that mirrors the room it stands in. */
export function useRoomMaterial(
  color: string,
  { roughness, metalness = 0, env = 1 }: { roughness: number; metalness?: number; env?: number },
) {
  const [material] = useState(
    () => new MeshStandardMaterial({ color, roughness, metalness, envMapIntensity: env * 0.55 }),
  )
  useEffect(() => () => material.dispose(), [material])
  useFrame(({ scene }) => reflectRoom(material, scene))
  return material
}

/** Creates something once and frees its graphics memory when the scene goes away. */
export function useOwned<T extends BufferGeometry | ShaderMaterial>(create: () => T) {
  const [value] = useState(create)
  useEffect(() => () => value.dispose(), [value])
  return value
}

/** Adds the 0 to 1 value that the LED shader uses for the wave mode. */
export function withAlong<T extends BufferGeometry>(
  geometry: T,
  value: (u: number, v: number, x: number, y: number) => number,
) {
  const uv = geometry.getAttribute('uv')
  const position = geometry.getAttribute('position')
  const along = new Float32Array(uv.count)
  for (let i = 0; i < uv.count; i++)
    along[i] = value(uv.getX(i), uv.getY(i), position.getX(i), position.getY(i))
  geometry.setAttribute('along', new BufferAttribute(along, 1))
  return geometry
}

type Place = { x: number; y?: number; z: number; turn?: number; tilt?: number; scale?: number }
/** Matrices for many copies of one object. */
export function placed(places: Place[]): Matrix4[] {
  const helper = new Object3D()
  return places.map(({ x, y = 0, z, turn = 0, tilt = 0, scale = 1 }) => {
    helper.position.set(x, y, z)
    helper.rotation.set(tilt, turn, 0, 'YXZ')
    helper.scale.setScalar(scale)
    helper.updateMatrix()
    return helper.matrix.clone()
  })
}
