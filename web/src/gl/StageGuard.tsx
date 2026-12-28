'use client'
import { Component, type ReactNode } from 'react'
import { useStage } from '@/stores/stage'

/** Whatever goes wrong while drawing, the page stays. The still pictures take over (plan 13.1). */
export class StageGuard extends Component<{ children: ReactNode }, { broken: boolean }> {
  state = { broken: false }
  static getDerivedStateFromError = () => ({ broken: true })
  componentDidCatch(error: Error) {
    console.warn('3D was switched off:', error.message)
    useStage.getState().fail()
  }
  render() {
    return this.state.broken ? null : this.props.children
  }
}

/** True when the browser can draw with WebGL 2 at all. */
export function canDraw() {
  try {
    const context = document.createElement('canvas').getContext('webgl2')
    context?.getExtension('WEBGL_lose_context')?.loseContext()
    return context !== null
  } catch {
    return false
  }
}
