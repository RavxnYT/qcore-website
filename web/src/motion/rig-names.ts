import { smoothstep } from '@/gl/scenes/desk/path'
import { glitchOnce } from '@/gl/transitions/director'
import { RIG, rigStage } from '@/gl/scenes/rig/stage'
import { lineOf, RIG_PARTS, RIG_STOPS, type RigPartId } from '@/gl/scenes/rig/timeline'
import { useStage } from '@/stores/stage'
import { chapterFrame } from './chapter-frame'
import { linePath, placeLabels, type LabelArea } from './label-layout'
import { pinnedFocus } from './pinned-focus'
import { fadeText, stopPlace } from './pinned-texts'
import { rigPoints } from './rig-points'
import still from './rig-still.json'
import { scrollState } from './scroll-state'

const FADE = 0.055
/** Progress in the middle of each text, for the Tab key. */
const PLACES = [0, 0.67, 1] as const

/** Draws the lines and places the names of C5. Returns a function that stops it. */
export function startRigNames(section: HTMLElement) {
  const [intro, names, end] = [...section.querySelectorAll<HTMLElement>('[data-stop]')] as [
    HTMLElement,
    HTMLElement,
    HTMLElement,
  ]
  const picture = names.querySelector<HTMLElement>('.rig-picture')!
  const labels = [...names.querySelectorAll<HTMLElement>('[data-part]')].flatMap((element, i) => {
    const id = element.dataset.part as RigPartId
    const at = RIG_PARTS.indexOf(id)
    const [path, dot] = names.querySelectorAll('[data-line]')[i]!.children as unknown as SVGElement[]
    return at < 0 ? [] : [{ element, id, at, path: path!, dot: dot! }]
  })
  names.dataset.placed = ''

  let order = labels
  let sizes: Array<{ width: number; height: number }> = []
  /** How much lower than its part each name wants to be, in pixels. */
  let lower: number[] = []
  let area: LabelArea = { top: 0, bottom: 0, left: 0, right: 0, gap: 0, width: 0 }
  let known = ''
  /** Sizes and columns only change with the screen, not while scrolling. */
  const measure = (floating: boolean) => {
    const { width, height } = { width: names.clientWidth, height: names.clientHeight }
    const key = [width, height, floating, document.fonts.status].join()
    if (key === known) return
    known = key
    const { tall, size, roomY } = rigStage(width, height, 1, 0)
    // Names stand in the order in which their lines touch the parts, so that lines do not cross.
    const heightOf = ({ id }: { id: RigPartId }) => {
      const { wide, tall: upright, anchor } = RIG[id]
      const at = (target: typeof wide) =>
        target.at[1] * roomY + (target.anchor ?? anchor)[1] * size * target.grow - (target.name ?? 0)
      return at(wide) * (1 - tall) + at(upright) * tall
    }
    order = [...labels].sort((a, b) => heightOf(b) - heightOf(a))
    lower = order.map(
      ({ id }) => ((RIG[id].wide.name ?? 0) * (1 - tall) + (RIG[id].tall.name ?? 0) * tall) * height,
    )
    sizes = order.map(({ element }) => ({ width: element.offsetWidth, height: element.offsetHeight }))
    const gutter = parseFloat(getComputedStyle(names).getPropertyValue('--names-gutter')) || 16
    // On very wide screens the names stay near the PC.
    const reach = Math.min(width / 2 - gutter, Math.max(height * 0.82, 300))
    area = {
      // The header and the loading line float above a pinned screen.
      top: floating ? Math.min(96, height * 0.2) : 24,
      bottom: height - Math.min(48, height * 0.035),
      left: width / 2 - reach,
      right: width / 2 + reach,
      gap: Math.min(28, height * 0.03),
      width,
    }
  }

  const place = (points: Array<{ x: number; y: number }>, share: (index: number) => number) => {
    const inputs = order.map(({ id, at }, i) => ({
      point: points[at]!,
      lower: lower[i],
      side: RIG[id].side,
      ...sizes[i]!,
    }))
    if (inputs.some(({ point }) => !point)) return
    placeLabels(inputs, area).forEach((corner, i) => {
      const { element, path, dot, at } = order[i]!
      const drawn = share(at)
      element.style.transform = `translate(${corner.x.toFixed(1)}px, ${corner.y.toFixed(1)}px)`
      element.style.opacity = String(smoothstep(0.55, 1, drawn))
      path.setAttribute('d', linePath(inputs[i]!, corner))
      path.style.strokeDashoffset = String(1 - drawn)
      dot.setAttribute('cx', inputs[i]!.point.x.toFixed(1))
      dot.setAttribute('cy', inputs[i]!.point.y.toFixed(1))
      dot.style.opacity = String(smoothstep(0, 0.12, drawn))
    })
  }
  /** The same points on the still picture. They are saved together with it, see scripts/render-stills.mjs. */
  const stillPoints = () => {
    const [box, frame] = [picture.getBoundingClientRect(), names.getBoundingClientRect()]
    const saved = box.width > box.height ? still.wide : still.tall
    return saved.map(([x, y]) => ({
      x: box.left - frame.left + x! * box.width,
      y: box.top - frame.top + y! * box.height,
    }))
  }

  let last = 0
  /** What was drawn last. Nothing is written to the page while nothing changes. */
  let drawn = ''
  let hidden = false
  let wasLive = false
  const show = (progress: number | null) => {
    const { live } = useStage.getState()
    // The way to the next chapter (F28). Not after a jump from somewhere else.
    if (live && progress === 1 && last > 0.9 && last < 1) glitchOnce()
    last = progress ?? 0
    if (progress === null) {
      for (const stop of [intro, names, end]) fadeText(stop, 1)
      measure(false)
      return place(stillPoints(), () => 1)
    }
    fadeText(intro, 1 - smoothstep(RIG_STOPS.intro.to - FADE, RIG_STOPS.intro.to, progress))
    fadeText(end, smoothstep(RIG_STOPS.end.from, RIG_STOPS.end.from + FADE, progress))
    // From now on the 3D scene draws. What stands there can still belong to the still picture.
    if (live && !wasLive) {
      drawn = ''
      hidden = false
      picture.style.opacity = ''
    }
    wasLive = live
    if (live) return
    // The 3D is still loading: the still picture fades in with its names.
    const open = smoothstep(0.24, 0.42, progress) * (1 - smoothstep(0.8, 0.9, progress))
    picture.style.opacity = String(open)
    measure(true)
    place(stillPoints(), () => open)
  }
  rigPoints.draw = (progress) => {
    if (!useStage.getState().live) return
    const lines = RIG_PARTS.map((_, i) => lineOf(i, RIG_PARTS.length, progress))
    const nothing = lines.every((line) => line === 0)
    if (nothing && hidden) return
    hidden = nothing
    const { width, height } = scrollState.viewport
    const places = rigPoints.at.map(({ x, y }) => `${x.toFixed(1)},${y.toFixed(1)}`).join()
    const key = `${progress} ${width} ${height} ${document.fonts.status} ${scrollState.drop.toFixed(1)} ${places}`
    if (key === drawn) return
    drawn = key
    measure(true)
    // Together with the PC, which stays in the middle when the address bar slides away.
    names.style.translate = scrollState.drop ? `0 ${(scrollState.drop / 2).toFixed(1)}px` : ''
    place(rigPoints.at, (i) => lines[i]!)
  }
  const stopFrames = chapterFrame('c5', show)
  const stopFocus = pinnedFocus('c5', section, stopPlace(PLACES))
  // Pictures and fonts can arrive later than the first drawing.
  const observer = new ResizeObserver(() => {
    if (scrollState.chapters.find(({ id }) => id === 'c5')?.pinned === false) show(null)
  })
  observer.observe(names)
  void document.fonts.ready.then(() => {
    known = drawn = ''
  })

  return () => {
    stopFrames()
    stopFocus()
    observer.disconnect()
    rigPoints.draw = null
    delete names.dataset.placed
    for (const element of [
      intro,
      names,
      end,
      picture,
      ...labels.flatMap(({ element, path, dot }) => [element, path, dot]),
    ])
      element.removeAttribute('style')
  }
}
