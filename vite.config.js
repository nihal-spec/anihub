import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import animeApi from './api/anime.js'

const animeApiDevMiddleware = {
  name: 'anime-api-dev-middleware',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      if (!req.url?.startsWith('/api/anime')) return next()
      animeApi(req, res)
    })
  },
}

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    animeApiDevMiddleware,
  ],
})
