import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter } from 'three'
import { MARK } from '@/components/brand/logo-paths'

const SIZE = 1024
let known: CanvasTexture | undefined
/** The logo in red and its soft light in green. It is made once per visit, because the wide blurs take a while. */
export const markTexture = () => (known ??= createTexture())

/** The logo fills the middle half, so the light has room around it. */
function createTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = SIZE
  const context = canvas.getContext('2d')!
  const [left, top, width, height] = MARK.viewBox.split(' ').map(Number) as [number, number, number, number]
  const path = new Path2D(MARK.path)
  const scale = SIZE / 2 / height
  context.fillStyle = '#000'
  context.fillRect(0, 0, SIZE, SIZE)
  context.globalCompositeOperation = 'lighter'
  const place = (shift = 0) =>
    context.setTransform(
      scale,
      0,
      0,
      scale,
      SIZE / 2 - (left + width / 2) * scale - shift,
      SIZE / 2 - (top + height / 2) * scale,
    )
  // Shadows are the only blur that works in every browser. The shape itself is drawn outside the canvas.
  for (const [blur, light] of [
    [40, 90],
    [130, 120],
    [260, 130],
  ] as const) {
    place(SIZE * 2)
    context.shadowColor = `rgb(0 ${light} 0)`
    context.shadowBlur = blur
    context.shadowOffsetX = SIZE * 2
    context.fillStyle = '#fff'
    context.fill(path)
  }
  context.shadowColor = 'transparent'
  place()
  context.fillStyle = '#f00'
  context.fill(path)
  const texture = new CanvasTexture(canvas)
  texture.minFilter = LinearMipmapLinearFilter
  texture.magFilter = LinearFilter
  texture.anisotropy = 4
  return texture
}
