import type { Texture, WebGLRenderTarget } from 'three'

/**
 * The lounge is drawn into this picture. The monitor on the desk shows it, and after the zoom the same picture
 * covers the whole view. Because both read the same pixels, the switch cannot be seen.
 */
export const loungePicture = { value: null as Texture | null }

/**
 * The same picture while it covers the view completely. The effects then read it directly, which saves drawing and
 * copying one full screen in every frame of the tour.
 */
export const fullView = { target: null as WebGLRenderTarget | null }
