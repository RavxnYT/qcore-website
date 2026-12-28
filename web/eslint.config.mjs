import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Shader values and 3D objects are changed in place every frame. Creating new ones would be slow.
    files: ['src/gl/**'],
    rules: { 'react-hooks/immutability': 'off' },
  },
  globalIgnores([
    '.shots/**','.next/**', 'out/**', 'next-env.d.ts', 'playwright-report/**', 'test-results/**']),
])
