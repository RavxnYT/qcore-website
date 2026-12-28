'use client'
import { useId, useSyncExternalStore, type ReactNode } from 'react'
import { motionChoice, onMotionChange, setMotionChoice } from '@/lib/motion'
import { RGB_MODES, useLighting } from '@/stores/lighting'
import { useStage } from '@/stores/stage'

const RAINBOW = 'linear-gradient(to right in oklch longer hue, oklch(0.78 0.2 0), oklch(0.78 0.2 360))'

/** One of several answers, as buttons next to each other. */
export function Choices<T extends string>({
  label,
  hideLabel = false,
  values,
  value,
  onChange,
  optional = () => '',
  children,
}: {
  label: string
  hideLabel?: boolean
  values: readonly T[]
  value: T
  onChange: (value: T) => void
  /** Extra classes for one of the buttons. */
  optional?: (value: T) => string
  children?: ReactNode
}) {
  return (
    <fieldset>
      <legend className={hideLabel ? 'sr-only' : 'mb-2 font-semibold'}>{label}</legend>
      <div className="choices">
        {values.map((option) => (
          <button
            key={option}
            type="button"
            className={optional(option)}
            aria-pressed={value === option}
            onClick={() => onChange(option)}
          >
            {option}
          </button>
        ))}
      </div>
      {children}
    </fieldset>
  )
}

export function ThemeChoice({ hideLabel }: { hideLabel?: boolean }) {
  const { choice, setChoice } = useLighting()
  return (
    <Choices
      label="Time of day"
      hideLabel={hideLabel}
      values={['auto', 'day', 'night']}
      value={choice}
      onChange={setChoice}
    />
  )
}
/** The colour of all lights on the site (F23), as a strip to drag along. */
export function LightStrip({ className = '' }: { className?: string }) {
  const { hue, setHue } = useLighting()
  const id = useId()
  return (
    <>
      <label htmlFor={id} className="sr-only">
        Light colour
      </label>
      <input
        id={id}
        type="range"
        min={0}
        max={359}
        value={hue ?? 143}
        onChange={(event) => setHue(Number(event.target.value))}
        aria-valuetext={hue === null ? 'Qcore green' : `Hue ${hue} degrees`}
        className={`light-strip ${className}`}
        style={{ '--rainbow': RAINBOW } as React.CSSProperties}
      />
    </>
  )
}
export function LightModes() {
  const { mode, setMode } = useLighting()
  return (
    <Choices
      label="RGB lighting"
      values={RGB_MODES}
      value={mode}
      onChange={setMode}
      // Less motion allows a steady light only (plan 4.2).
      optional={(value) => (value === 'static' ? '' : 'motion-reduce:hidden')}
    />
  )
}
export function ResetLight() {
  const { setHue, setMode } = useLighting()
  return (
    <button
      type="button"
      onClick={() => {
        setHue(null)
        setMode('static')
      }}
      className="btn btn-quiet"
    >
      Reset to Qcore green
    </button>
  )
}
export function MotionChoice() {
  const motion = useSyncExternalStore(onMotionChange, motionChoice, () => 'auto' as const)
  return <Choices label="Motion" values={['auto', 'less']} value={motion} onChange={setMotionChoice} />
}
export function GraphicsChoice() {
  const { choice, setChoice } = useStage()
  return (
    <Choices
      label="3D graphics"
      values={['auto', 'high', 'low', 'off']}
      value={choice}
      onChange={setChoice}
    />
  )
}
/** Why there are still images instead of 3D, if there are. */
export function GraphicsNote({ className = '' }: { className?: string }) {
  const { failed, blocked } = useStage()
  if (!failed && !blocked) return null
  return (
    <p className={`text-muted ${className}`}>
      {failed
        ? '3D is not available on this device, so you see still images.'
        : blocked === 'motion'
          ? 'Less motion is on, so you see still images.'
          : 'Data saver is on, so you see still images.'}
    </p>
  )
}

/** Everything below each other, for the menu. The footer shows the same in a shorter way. */
export function LightingControls() {
  return (
    <div className="grid gap-6">
      <ThemeChoice />
      <div className="grid justify-items-start gap-2">
        <LightModes />
        <LightStrip className="max-w-80" />
        <ResetLight />
      </div>
      <MotionChoice />
      <div className="grid gap-2">
        <GraphicsChoice />
        <GraphicsNote />
      </div>
    </div>
  )
}
