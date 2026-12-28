'use client'
import { useId, useSyncExternalStore } from 'react'
import { motionChoice, onMotionChange, setMotionChoice } from '@/lib/motion'
import { RGB_MODES, useLighting } from '@/stores/lighting'
import { useStage } from '@/stores/stage'

const RAINBOW = 'linear-gradient(to right in oklch longer hue, oklch(0.78 0.2 0), oklch(0.78 0.2 360))'
const chip =
  'min-h-11 border px-3 font-semibold capitalize aria-pressed:border-accent-ink aria-pressed:text-accent-ink'

export function LightingControls() {
  const { choice, setChoice, hue, setHue, mode, setMode } = useLighting()
  const id = useId()
  const graphics = useStage()
  const motion = useSyncExternalStore(onMotionChange, motionChoice, () => 'auto' as const)
  return (
    <div className="grid gap-6">
      <fieldset>
        <legend className="mb-2 font-semibold">Time of day</legend>
        <div className="flex flex-wrap gap-2">
          {(['auto', 'day', 'night'] as const).map((value) => (
            <button
              key={value}
              type="button"
              className={chip}
              aria-pressed={choice === value}
              onClick={() => setChoice(value)}
            >
              {value}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-2 font-semibold">RGB lighting</legend>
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
          className="h-11 w-full max-w-80 appearance-none bg-transparent [&::-moz-range-thumb]:h-8 [&::-moz-range-thumb]:w-3 [&::-moz-range-thumb]:rounded-none [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-text [&::-moz-range-track]:h-3 [&::-moz-range-track]:bg-(image:--rainbow) [&::-webkit-slider-runnable-track]:h-3 [&::-webkit-slider-runnable-track]:bg-(image:--rainbow) [&::-webkit-slider-thumb]:-mt-2.5 [&::-webkit-slider-thumb]:h-8 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:bg-text"
          style={{ '--rainbow': RAINBOW } as React.CSSProperties}
        />
        <div className="mt-2 flex flex-wrap gap-2 min-[24rem]:max-sm:grid min-[24rem]:max-sm:grid-cols-4 min-[24rem]:max-sm:motion-reduce:flex">
          {RGB_MODES.map((value) => (
            <button
              key={value}
              type="button"
              className={`${chip} min-[24rem]:max-sm:px-1 min-[24rem]:max-sm:text-[0.9375rem] ${value === 'static' ? '' : 'motion-reduce:hidden'}`}
              aria-pressed={mode === value}
              onClick={() => setMode(value)}
            >
              {value}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => {
            setHue(null)
            setMode('static')
          }}
          className="btn btn-quiet mt-1"
        >
          Reset to Qcore green
        </button>
      </fieldset>
      <fieldset>
        <legend className="mb-2 font-semibold">Motion</legend>
        <div className="flex flex-wrap gap-2">
          {(['auto', 'less'] as const).map((value) => (
            <button
              key={value}
              type="button"
              className={chip}
              aria-pressed={motion === value}
              onClick={() => setMotionChoice(value)}
            >
              {value}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-2 font-semibold">3D graphics</legend>
        <div className="flex flex-wrap gap-2">
          {(['auto', 'high', 'low', 'off'] as const).map((value) => (
            <button
              key={value}
              type="button"
              className={chip}
              aria-pressed={graphics.choice === value}
              onClick={() => graphics.setChoice(value)}
            >
              {value}
            </button>
          ))}
        </div>
        {(graphics.failed || graphics.blocked) && (
          <p className="mt-2 text-muted">
            {graphics.failed
              ? '3D is not available on this device, so you see still images.'
              : graphics.blocked === 'motion'
                ? 'Less motion is on, so you see still images.'
                : 'Data saver is on, so you see still images.'}
          </p>
        )}
      </fieldset>
    </div>
  )
}
