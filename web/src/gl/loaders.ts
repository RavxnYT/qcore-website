'use client'
import { useLoader } from '@react-three/fiber'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { asset } from '@/lib/base-path'
import type { ActiveQuality } from './quality'

/** Loads a model made by `pnpm models`. Phones and the Low level get the smaller file. Nothing comes from other servers. */
export function useModel(name: string, quality: ActiveQuality) {
  const url = asset(`/models/${name}${quality === 'low' ? '.low' : ''}.glb`)
  return useLoader(GLTFLoader, url, (loader) => loader.setMeshoptDecoder(MeshoptDecoder))
}
