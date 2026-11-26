import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// VITE_BASE lets the same build run at "/" (served by FastAPI) or "/Calories_Tracker/" (GitHub Pages).
export default defineConfig({
  base: process.env.VITE_BASE || '/',
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': path.resolve(import.meta.dirname, 'src') } },
  server: {
    proxy: { '/api': 'http://127.0.0.1:8100', '/health': 'http://127.0.0.1:8100' },
  },
  build: { outDir: '../web/dist', emptyOutDir: true },
})
