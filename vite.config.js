/* global process */
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import githubProjectsHandler from './api/github-projects.js'

function localGithubApiPlugin(env) {
  const attachMiddleware = (server) => {
    server.middlewares.use('/api/github-projects', async (req, res) => {
      if (env.GITHUB_USERNAME && !process.env.GITHUB_USERNAME) {
        process.env.GITHUB_USERNAME = env.GITHUB_USERNAME
      }
      if (env.GITHUB_TOKEN && !process.env.GITHUB_TOKEN) {
        process.env.GITHUB_TOKEN = env.GITHUB_TOKEN
      }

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

      try {
        await githubProjectsHandler(req, adapterRes)
      } catch (error) {
        res.statusCode = 500
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        res.end(JSON.stringify({ error: error?.message || 'Internal sync error' }))
      }
    })
  }

  return {
    name: 'local-github-api',
    configureServer: attachMiddleware,
    configurePreviewServer: attachMiddleware
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react(), tailwindcss(), localGithubApiPlugin(env)]
  }
})
