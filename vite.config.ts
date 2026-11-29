import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' lets the built site work from any folder (GitHub Pages, Netlify, or inside a phone app wrapper).
export default defineConfig({
  base: './',
  plugins: [react()],
})
