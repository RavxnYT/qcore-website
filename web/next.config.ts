import path from 'node:path'
import type { NextConfig } from 'next'

/** GitHub Pages can only show finished files, and it shows them in a folder with the name of the repository. */
const asFiles = process.env.STATIC_EXPORT === 'true'

const nextConfig: NextConfig = {
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
  ...(asFiles && { output: 'export', trailingSlash: true }),
  // Login and admin panel need a server. Their files end in .server.ts(x) and do not exist for GitHub Pages.
  pageExtensions: asFiles ? ['tsx', 'ts'] : ['server.tsx', 'server.ts', 'tsx', 'ts'],
  // Tests save values and look at the public pages after it. That must not change the files of the build.
  experimental: {
    isrFlushToDisk: process.env.KEEP_BUILD !== 'true',
    // Photos are made smaller in the browser, but one is still bigger than the usual limit of 1 MB.
    serverActions: { bodySizeLimit: '4mb' },
  },
  // The development server keeps notes about all pages. They do not fit to a site without the admin panel, so
  // publish-pages.mjs checks the types of the whole site before it builds.
  typescript: { ignoreBuildErrors: asFiles },
  reactStrictMode: true,
  poweredByHeader: false,
  // The plan files live one level up, so tell Turbopack where the app starts.
  turbopack: { root: path.resolve(import.meta.dirname) },
}

export default nextConfig
