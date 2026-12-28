'use client'
import { useLayoutEffect, useRef } from 'react'
import type { BufferGeometry, InstancedMesh, Material, Matrix4 } from 'three'

/** Many copies of one object in a single draw call. */
export function Many({
  geometry,
  material,
  at,
}: {
  geometry: BufferGeometry
  material: Material
  at: Matrix4[]
}) {
  const mesh = useRef<InstancedMesh>(null)
  useLayoutEffect(() => {
    if (!mesh.current) return
    at.forEach((matrix, i) => mesh.current!.setMatrixAt(i, matrix))
    mesh.current.instanceMatrix.needsUpdate = true
    mesh.current.computeBoundingSphere()
  }, [at])
  return <instancedMesh ref={mesh} args={[geometry, material, at.length]} />
}
