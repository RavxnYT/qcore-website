import { CanvasTexture, SRGBColorSpace } from 'three'

/** Usual ball colours. 1 to 7 are solid, 9 to 15 have a white band with the same colours. */
const COLOURS = ['#e0a614', '#1c3f9e', '#b3241c', '#4b2a78', '#d2601a', '#17683a', '#6d1a20']
const WHITE = '#f1ecdc'

/** One picture with a 4 x 4 grid: field 0 is the cue ball, the others are numbers 1 to 15. */
export function ballFields() {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 512
  const draw = canvas.getContext('2d')!
  for (let number = 0; number < 16; number++) {
    const [x, y] = [(number % 4) * 256, Math.floor(number / 4) * 128]
    const colour = number === 0 ? WHITE : number === 8 ? '#0b0c0b' : COLOURS[((number - 1) % 8) % 7]!
    draw.fillStyle = number > 8 ? WHITE : colour
    draw.fillRect(x, y, 256, 128)
    if (number > 8) {
      draw.fillStyle = COLOURS[number - 9]!
      draw.fillRect(x, y + 36, 256, 56)
    }
    if (number === 0) continue
    // Number discs on two opposite sides. Near the equator the picture is hardly stretched.
    for (const cx of [x + 64, x + 192]) {
      draw.fillStyle = WHITE
      draw.beginPath()
      draw.arc(cx, y + 64, 19, 0, Math.PI * 2)
      draw.fill()
      draw.fillStyle = '#111311'
      draw.font = '700 25px Arial, Helvetica, sans-serif'
      draw.textAlign = 'center'
      draw.textBaseline = 'middle'
      draw.fillText(String(number), cx, y + 65.5)
    }
  }
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  return texture
}
