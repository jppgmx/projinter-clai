import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'
import { loadEnv } from 'vite'
import { defineConfig } from 'vitest/config'

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const target = env.VITE_API_PROXY_TARGET ?? 'http://localhost:8080'
  // Modo simulado: só em development com VITE_MOCK=true (nunca em build de produção).
  const mockAtivo = command === 'serve' && mode === 'development' && env.VITE_MOCK === 'true'
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: [
        ...(mockAtivo
          ? [
              { find: /^@\/utils\/auth$/, replacement: fileURLToPath(new URL('./src/mocks/auth.ts', import.meta.url)) },
              { find: /^@\/utils\/(estudantes|estudos-caso|planos-acao|admin-contas)$/, replacement: fileURLToPath(new URL('./src/mocks/$1-servico.ts', import.meta.url)) },
            ]
          : []),
        { find: '@', replacement: fileURLToPath(new URL('./src', import.meta.url)) },
      ],
    },
    server: {
      port: 4040,
      strictPort: true,
      proxy: { '/api': { target, changeOrigin: true } },
    },
    preview: { proxy: { '/api': { target, changeOrigin: true } } },
    test: {
      environment: 'jsdom',
      setupFiles: ['./tests/setup.ts'],
      include: ['tests/**/*.test.{ts,tsx}'],
    },
  }
})
