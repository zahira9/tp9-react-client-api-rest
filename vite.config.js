import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Le proxy evite les problemes de CORS en developpement : le navigateur
// appelle /api sur le serveur Vite, qui relaie vers le backend Spring.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: process.env.VITE_BACKEND ?? 'http://localhost:8095',
        changeOrigin: true,
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/__tests__/setup.js'],
  },
})