import { defineConfig, mergeConfig } from 'vite'
import base from './vite.config'

export default defineConfig(async (env) => {
  const resolvida = typeof base === 'function' ? await base(env) : await base
  return mergeConfig(resolvida, {
    server: { port: 5174, proxy: { '/api': 'http://localhost:8080' } },
  })
})
