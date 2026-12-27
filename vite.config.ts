import react from '@vitejs/plugin-react'
import {defineConfig} from 'vite'
import tailwind from './scripts/styles.mjs'

export default defineConfig({
  base:'./', plugins:[react(),tailwind()],
  build:{license:{fileName:'licenses.md'},assetsInlineLimit:0,chunkSizeWarningLimit:1650,cssCodeSplit:false}
})
