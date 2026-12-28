import type { BufferGeometry } from 'three'

/** Lets the page draw and react before the next piece of work. */
const pause = () => new Promise<void>((done) => setTimeout(done))

/**
 * Shapes of a scene that take long to build. `prepare` builds them one after the other with a pause in between, before
 * the scene is shown. Built all at once, they would hold up the page for 50 to 100 ms while somebody is scrolling.
 *
 * They are built once and kept. dispose() only frees the graphics memory, and a disposed shape can be drawn again.
 */
export class Stock<Name extends string> {
  private readonly made = new Map<Name, BufferGeometry>()
  constructor(private readonly recipes: Record<Name, () => BufferGeometry>) {}

  get(name: Name) {
    const known = this.made.get(name)
    if (known) return known
    const shape = this.recipes[name]()
    this.made.set(name, shape)
    return shape
  }
  async prepare() {
    for (const name of Object.keys(this.recipes) as Name[]) {
      if (this.made.has(name)) continue
      this.get(name)
      await pause()
    }
  }
}
