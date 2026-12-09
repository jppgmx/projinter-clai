import { describe, expect, it } from 'vitest'
import * as authSimulado from '@/mocks/auth'

describe('login simulado (mocks/auth)', () => {
  it('aceita qualquer credencial e devolve a identidade fictícia', async () => {
    const identidade = await authSimulado.entrar('qualquer', 'qualquer')
    expect(identidade.matricula).toBe('admin.teste')
    expect(await authSimulado.consultarSessao()).toEqual(identidade)
  })

  it('devolve uma cópia a cada chamada', async () => {
    const primeira = await authSimulado.entrar('a', 'b')
    primeira.papeisSetoriais.push('ALTERADO')
    const segunda = await authSimulado.entrar('a', 'b')
    expect(segunda.papeisSetoriais).toEqual([])
  })

  it('mantém o restante do módulo real de autenticação', () => {
    expect(authSimulado.sessaoQueryKey).toEqual(['sessao'])
    expect(typeof authSimulado.criarLogout).toBe('function')
  })
})

describe('usuário de teste fora de produção', () => {
  // Lê o código-fonte como texto: o vite.config só troca utils/auth por mocks/auth em
  // development com VITE_MOCK=true, então nada fora de mocks/ pode citar o usuário de teste
  // nem importar o módulo simulado diretamente.
  const arquivos = import.meta.glob<string>('/src/**/*.{ts,tsx}', {
    query: '?raw',
    import: 'default',
    eager: true,
  })
  const foraDeMocks = Object.entries(arquivos).filter(([caminho]) => !caminho.startsWith('/src/mocks/'))

  it('encontra os arquivos de src/ para verificar', () => {
    expect(foraDeMocks.length).toBeGreaterThan(10)
  })

  it('nenhum arquivo fora de mocks/ cita admin.teste', () => {
    const citam = foraDeMocks.filter(([, texto]) => texto.includes('admin.teste')).map(([caminho]) => caminho)
    expect(citam).toEqual([])
  })

  it('nenhum arquivo fora de mocks/ importa mocks/auth diretamente', () => {
    const importam = foraDeMocks.filter(([, texto]) => /mocks\/auth/.test(texto)).map(([caminho]) => caminho)
    expect(importam).toEqual([])
  })
})
