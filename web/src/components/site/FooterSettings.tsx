'use client'
import { useId } from 'react'
import { GraphicsChoice, LightModes, MotionChoice } from './LightingControls'

/** The settings that few visitors need, in a small window. It closes with Escape or a click beside it. */
export function FooterSettings() {
  const id = useId()
  return (
    <>
      <button type="button" popoverTarget={id} className="btn btn-quiet">
        Display settings
      </button>
      <div id={id} popover="auto" role="dialog" aria-label="Display settings" className="settings-window">
        <div className="grid gap-5">
          <LightModes />
          <MotionChoice />
          <GraphicsChoice />
          <button
            type="button"
            popoverTarget={id}
            popoverTargetAction="hide"
            className="btn btn-secondary cut panel justify-self-start [--panel-line:var(--line-strong)]"
          >
            Done
          </button>
        </div>
      </div>
    </>
  )
}
