import { defineConfig } from 'vite'

// The docs folder also contains hand-maintained notes, screenshots and game art.
export default defineConfig({
  base: './',
  publicDir: false,
  build: {
    outDir: 'docs',
    emptyOutDir: false,
    rollupOptions: { output: { entryFileNames: 'assets/game.js' } }
  }
})
