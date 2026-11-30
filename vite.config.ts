import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

/*
 * NOTE: `three` / `@react-three/fiber` / `@react-three/drei` are intentionally NOT
 * listed in manualChunks. When they were, Rollup emitted `three-vendor` as a
 * dependency of the entry graph and Vite added a `<link rel="modulepreload">`
 * for it in index.html — which downloaded ~269KB (gzip) before first paint and
 * defeated the lazy() import of HeroScene. Left to Rollup's code splitting, the
 * 3D stack lands in the HeroScene chunk and is only fetched when that dynamic
 * import actually runs.
 */
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    include: ['three', 'gsap', 'lenis'],
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'gsap-vendor': ['gsap'],
        },
      },
    },
  },
})
