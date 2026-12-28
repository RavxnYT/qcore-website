/**
 * Folder of the site on its server: nothing on an own domain, /qcore-website on GitHub Pages. Next.js adds it to links
 * by itself, but not to files that our own code loads.
 */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? ''
export const asset = (path: `/${string}`) => BASE_PATH + path

/** Path of a page as the site knows it: without the folder and without a slash at the end. */
export function cleanPath(pathname: string, base = BASE_PATH) {
  const inside = base && pathname.startsWith(base) ? pathname.slice(base.length) : pathname
  return inside.replace(/\/+$/, '') || '/'
}
