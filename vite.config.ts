import { execSync } from 'node:child_process'
import { resolve } from 'node:path'
import { build, defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { createManifest } from './src/manifest'

function eyedAssets(): Plugin {
  return {
    name: 'eyed-assets',
    buildStart() {
      execSync('node scripts/generate-icons.mjs', { stdio: 'inherit' })
    },
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'manifest.json',
        source: `${JSON.stringify(createManifest(), null, 2)}\n`,
      })
    },
    async closeBundle() {
      const common = { configFile: false as const, publicDir: false as const, plugins: [] as never[] }
      await build({
        ...common,
        build: {
          emptyOutDir: false,
          outDir: 'dist',
          lib: {
            entry: resolve('src/content/index.ts'),
            formats: ['iife'],
            name: 'EyedContent',
            fileName: () => 'content.js',
          },
          rollupOptions: { output: { extend: true } },
        },
      })
      await build({
        ...common,
        build: {
          emptyOutDir: false,
          outDir: 'dist',
          lib: {
            entry: resolve('src/background/index.ts'),
            formats: ['es'],
            fileName: () => 'background.js',
          },
          rollupOptions: { output: { inlineDynamicImports: true } },
        },
      })
    },
  }
}

export default defineConfig({
  base: './',
  plugins: [react(), eyedAssets()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        popup: resolve('popup.html'),
        settings: resolve('settings.html'),
      },
    },
  },
})
