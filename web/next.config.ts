import path from 'node:path'
import type { NextConfig } from 'next'

/** GitHub Pages can only show finished files, and it shows them in a folder with the name of the repository. */
const asFiles = process.env.STATIC_EXPORT === 'true'

const nextConfig: NextConfig = {
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
  ...(asFiles && { output: 'export', trailingSlash: true }),
  reactStrictMode: true,
  poweredByHeader: false,
  // The plan files live one level up, so tell Turbopack where the app starts.
  turbopack: { root: path.resolve(import.meta.dirname) },
}

export default nextConfig
