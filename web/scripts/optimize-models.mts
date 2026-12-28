// assets-src/models/*.glb  ->  public/models/<name>.glb (computers) and <name>.low.glb (phones).
// Run after adding or changing a model: pnpm models
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { dedup, getBounds, meshopt, prune, textureCompress, weld } from '@gltf-transform/functions'
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer'
import fs from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const SOURCE = '../assets-src/models'
const TARGET = 'public/models'
const VARIANTS = [
  { suffix: '', texture: 2048, limitKB: 2500 },
  { suffix: '.low', texture: 1024, limitKB: 1000 },
]

await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready])
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder })

const licences = await fs.readFile('../assets-src/LICENSES.md', 'utf8')
const files = (await fs.readdir(SOURCE)).filter((file) => file.endsWith('.glb'))
await fs.mkdir(TARGET, { recursive: true })
let failed = false

for (const file of files) {
  if (!licences.includes(`models/${file}`)) {
    console.error(`FAIL  ${file} is not listed in assets-src/LICENSES.md`)
    failed = true
    continue
  }
  const source = path.join(SOURCE, file)
  for (const { suffix, texture, limitKB } of VARIANTS) {
    const doc = await io.read(source)
    await doc.transform(
      dedup(),
      weld(),
      prune(),
      textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [texture, texture], quality: 82 }),
      meshopt({ encoder: MeshoptEncoder, level: 'medium' }),
    )
    const bytes = await io.writeBinary(doc)
    await fs.writeFile(path.join(TARGET, file.replace('.glb', `${suffix}.glb`)), bytes)
    const triangles = doc
      .getRoot()
      .listMeshes()
      .flatMap((mesh) => mesh.listPrimitives())
      .reduce(
        (sum, p) => sum + (p.getIndices()?.getCount() ?? p.getAttribute('POSITION')?.getCount() ?? 0) / 3,
        0,
      )
    const { min, max } = getBounds(doc.getRoot().listScenes()[0]!)
    const size = max.map((v, i) => (v - min[i]!).toFixed(2)).join(' x ')
    const kb = bytes.byteLength / 1024
    if (kb > limitKB) failed = true
    console.log(
      `${kb > limitKB ? 'FAIL' : 'PASS'}  ${(file + suffix).padEnd(22)} ${kb.toFixed(0)} KB (source ${((await fs.stat(source)).size / 1024).toFixed(0)} KB), ${triangles} triangles, ${size} m`,
    )
  }
}
process.exit(failed ? 1 : 0)
