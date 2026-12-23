import { resolve } from 'node:path'
import { defineConfig } from 'vite'

export default defineConfig({
  root: resolve('demo'),
  publicDir: resolve('public'),
  server: { port: 4174, strictPort: true },
})
