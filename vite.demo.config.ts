import { resolve } from 'node:path'
import { defineConfig } from 'vite'

export default defineConfig({
  root: resolve('demo'),
  server: { port: 4174, strictPort: true },
})
