/* global process */
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import githubProjectsHandler from './api/github-projects.js'
import contactHandler from './api/contact.js'

const FORWARDED_ENV_KEYS = [
  'GITHUB_USERNAME',
  'GITHUB_TOKEN',
  'MONGODB_URI',
  'MONGODB_URL',
  'MONGODB_DB_NAME',
  'WEB3FORMS_ACCESS_KEY',
  'VITE_WEB3FORMS_ACCESS_KEY',
  'BLOB_READ_WRITE_TOKEN'
]

function syncEnvToProcess(env) {
  for (const key of FORWARDED_ENV_KEYS) {
    if (env[key] && !process.env[key]) {
      process.env[key] = env[key]
    }
  }
}

function createVercelAdapter(req, res) {
  const parsed = new URL(req.url || '/', 'http://localhost')
  req.query = Object.fromEntries(parsed.searchParams.entries())

  const adapterRes = {
    setHeader(name, value) {
      res.setHeader(name, value)
    },
    status(code) {
      res.statusCode = code
      return adapterRes
    },
    json(payload) {
      if (!res.getHeader('Content-Type')) {
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
      }
      res.end(JSON.stringify(payload))
      return adapterRes
    }
  }

  return adapterRes
}

function localApiPlugin(env) {
  const mountHandler = (route, handler) => async (req, res) => {
    syncEnvToProcess(env)
    const adapterRes = createVercelAdapter(req, res)
    try {
      await handler(req, adapterRes)
    } catch (error) {
      res.statusCode = 500
      res.setHeader('Content-Type', 'application/json; charset=utf-8')
      res.end(JSON.stringify({ error: error?.message || 'Internal API error' }))
    }
  }

  const attachMiddleware = (server) => {
    server.middlewares.use('/api/github-projects', mountHandler('/api/github-projects', githubProjectsHandler))
    server.middlewares.use('/api/contact', mountHandler('/api/contact', contactHandler))
  }

  return {
    name: 'local-vercel-api',
    configureServer: attachMiddleware,
    configurePreviewServer: attachMiddleware
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  syncEnvToProcess(env)
  return {
    plugins: [react(), tailwindcss(), localApiPlugin(env)]
  }
})
