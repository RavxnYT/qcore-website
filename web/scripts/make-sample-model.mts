// Builds assets-src/models/core-mark.glb from the logo, with a brushed metal picture on it.
// It proves the model pipeline from source file to screen. Run: pnpm models:sample
import { Document, NodeIO } from '@gltf-transform/core'
import fs from 'node:fs/promises'
import sharp from 'sharp'
import { bodyGeometry } from '@/gl/scenes/mark-geometry'

const SIZE = 2048
const pixels = Buffer.alloc(SIZE * SIZE * 3)
let seed = 7
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
for (let y = 0; y < SIZE; y++) {
  const line = 150 + random() * 50
  for (let x = 0; x < SIZE; x++)
    pixels.fill(Math.round(line + random() * 14), (y * SIZE + x) * 3, (y * SIZE + x) * 3 + 3)
}
const picture = await sharp(pixels, { raw: { width: SIZE, height: SIZE, channels: 3 } })
  .png()
  .toBuffer()

const geometry = bodyGeometry()
const doc = new Document()
const buffer = doc.createBuffer()
const attribute = (name: 'position' | 'normal' | 'uv', type: 'VEC3' | 'VEC2') =>
  doc
    .createAccessor()
    .setType(type)
    .setArray(new Float32Array(geometry.getAttribute(name).array))
    .setBuffer(buffer)
const material = doc
  .createMaterial('brushed-metal')
  .setMetallicFactor(0.55)
  .setRoughnessFactor(0.4)
  .setBaseColorTexture(doc.createTexture('brushed').setImage(picture).setMimeType('image/png'))
const primitive = doc
  .createPrimitive()
  .setAttribute('POSITION', attribute('position', 'VEC3'))
  .setAttribute('NORMAL', attribute('normal', 'VEC3'))
  .setAttribute('TEXCOORD_0', attribute('uv', 'VEC2'))
  .setMaterial(material)
doc
  .createScene()
  .addChild(doc.createNode('core-mark').setMesh(doc.createMesh('core-mark').addPrimitive(primitive)))
await fs.mkdir('../assets-src/models', { recursive: true })
await fs.writeFile('../assets-src/models/core-mark.glb', await new NodeIO().writeBinary(doc))
console.log('Wrote assets-src/models/core-mark.glb')
