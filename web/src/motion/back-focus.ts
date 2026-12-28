/**
 * Keyboard focus after Back and Forward between places on one page (BUG-035). The browser only restores the scroll
 * position, so the focus could stay on a link in a chapter that nobody sees any more.
 */

/** The link that was used to leave a place, by the address of that place. */
const leftBy = new Map<string, HTMLElement>()
export const rememberLink = (link: HTMLElement) => void leftBy.set(location.href, link)

const isSeen = (element: Element) => {
  const { top, bottom, width } = element.getBoundingClientRect()
  return (
    width > 0 &&
    bottom > 0 &&
    top < innerHeight &&
    element.checkVisibility({ opacityProperty: true, visibilityProperty: true })
  )
}

/** Focus goes back to the link that led away, or else to the chapter on the screen, so that Tab goes on from there. */
export function returnFocus() {
  const path = location.pathname
  const link = leftBy.get(location.href)
  const check = () => {
    if (location.pathname !== path) return
    const now = document.activeElement
    if (!now || now === document.body) return
    if (!now.matches('[data-chapter]') && isSeen(now)) return
    if (link?.isConnected && isSeen(link)) return link.focus({ preventScroll: true })
    const chapter = [...document.querySelectorAll<HTMLElement>('[data-chapter]')].find((section) => {
      const { top, bottom } = section.getBoundingClientRect()
      return top <= innerHeight / 2 && bottom > innerHeight / 2
    })
    if (!chapter || chapter === now) return
    chapter.tabIndex = -1
    chapter.focus({ preventScroll: true })
  }
  // The browser restores the scroll position after this event, and the texts of that place appear one frame later.
  requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(check)))
}
