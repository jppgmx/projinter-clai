import type { Identidade } from '@/types/auth'

// Versão simulada do módulo de autenticação. Só entra no lugar de utils/auth.ts
// em desenvolvimento com VITE_MOCK=true. O restante (criarLogout, avisos etc.) vem do módulo real.
export * from '../utils/auth'

export const IDENTIDADE_MOCK: Identidade = { id: 1, matricula: 'admin.teste', papeisSetoriais: [], role: 'ADMIN' }

export async function consultarSessao(_automatica = false): Promise<Identidade> {
  return structuredClone(IDENTIDADE_MOCK)
}

export async function entrar(_matricula: string, _senha: string): Promise<Identidade> {
  return structuredClone(IDENTIDADE_MOCK)
}
