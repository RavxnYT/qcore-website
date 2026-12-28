import { useEffect, useState } from 'react'
import { Color, ShaderMaterial, SRGBColorSpace, type Texture, TextureLoader, Vector2 } from 'three'
import { BRAND_GREEN } from '@/components/brand/logo-paths'
import { BRANCH_ART, type BranchArt } from '@/data/types'
import { cardFragment, cardVertex } from '../../shaders/s05-card'
import { pick } from '../../uniforms'

export const cardMaterial = (art: BranchArt, mark: Texture) =>
  new ShaderMaterial({
    vertexShader: cardVertex,
    fragmentShader: cardFragment,
    defines: { ART: BRANCH_ART.indexOf(art) },
    uniforms: {
      ...pick('uTime', 'uMode', 'uPointer', 'uAccent', 'uTheme', 'uOctaves', 'uPixelRatio'),
      uMark: { value: mark },
      uBrand: { value: new Color(BRAND_GREEN) },
      uInk: { value: new Color('#0b1a0e') },
      uSize: { value: new Vector2(1, 1) },
      uCut: { value: 0 },
      uDim: { value: 1 },
      uSign: { value: new Vector2(0.2, 0.19) },
      uCoveredBelow: { value: 0 },
      uPhoto: { value: null },
      uPhotoShape: { value: 0 },
      uRipple: { value: null },
      uRippleOn: { value: 0 },
      uRippleCell: { value: new Vector2(1, 1) },
    },
    transparent: true,
    depthTest: false,
    depthWrite: false,
  })

/** Loads each photo once, and frees all of them with the scene. Until a photo is there, the artwork is shown. */
export function usePhotos() {
  const [photos] = useState(() => new Map<string, Texture>())
  useEffect(
    () => () => {
      photos.forEach((photo) => photo.dispose())
      photos.clear()
    },
    [photos],
  )
  return (url: string) => {
    let texture = photos.get(url)
    if (!texture) {
      texture = new TextureLoader().load(url)
      texture.colorSpace = SRGBColorSpace
      photos.set(url, texture)
    }
    const image = texture.image as HTMLImageElement | undefined
    return image?.width ? { texture, shape: image.width / image.height } : null
  }
}
