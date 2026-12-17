import type { IncomingMessage, ServerResponse } from 'node:http'
import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Connect, type Plugin } from 'vite'
import { loginHandler, submissionsHandler, submitHandler } from './server/handlers.ts'

function anketaApi(): Plugin {
  const routes: Record<string, (req: IncomingMessage, res: ServerResponse) => Promise<unknown>> = {
    '/api/submit': submitHandler,
    '/api/login': loginHandler,
    '/api/submissions': submissionsHandler,
  }
  return {
    name: 'anketa-api',
    configureServer(server) {
      server.middlewares.use(async (req: Connect.IncomingMessage, res, next) => {
        const url = req.url?.split('?')[0] ?? ''
        const handler = routes[url]
        if (!handler) {
          next()
          return
        }
        try {
          await handler(req, res)
        } catch (error) {
          console.error(error)
          if (!res.headersSent) {
            res.statusCode = 500
            res.setHeader('content-type', 'application/json; charset=utf-8')
            res.end(JSON.stringify({ error: 'server' }))
          }
        }
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), anketaApi()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
})
