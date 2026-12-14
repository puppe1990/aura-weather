import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import fs from 'fs'
import path from 'path'
import { defineConfig } from 'vite'

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return
          }
          const distDir = path.resolve(__dirname, 'dist')
          const srcAssets = path.resolve(__dirname, 'src/assets')
          const distAssets = path.resolve(distDir, 'src/assets')
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true })
          }
        },
      },
      // Rewrites the service worker precache list with the hashed files actually
      // emitted to dist/, so a first visit is enough for the app to work offline.
      {
        name: 'pwa-precache-manifest',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return
          }
          const distDir = path.resolve(__dirname, 'dist')
          const swPath = path.join(distDir, 'sw.js')
          if (!fs.existsSync(swPath)) {
            return
          }
          const listFiles = (dir: string): string[] =>
            fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
              const full = path.join(dir, entry.name)
              return entry.isDirectory() ? listFiles(full) : [full]
            })
          const files = listFiles(distDir)
            .map((file) => `/${path.relative(distDir, file).split(path.sep).join('/')}`)
            .filter((file) => file !== '/sw.js')
          const source = fs.readFileSync(swPath, 'utf8')
          fs.writeFileSync(
            swPath,
            source.replace(`'__PRECACHE__'`, JSON.stringify(['/', ...files])),
          )
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  }
})
