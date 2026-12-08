import { beforeEach, describe, expect, it, vi } from 'vitest'
import { alterarStatusConta, criarConta, editarConta, listarContas, redefinirSenha, revogarSessoes } from '@/utils/admin-contas'
import { validarSenha } from '@/utils/consulta-admin'

const fetchMock = vi.fn()
const papeis = { role: 'ADMIN' as const, papeisSetoriais: ['Apoio'] }

beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
})

describe('serviço de administração', () => {
  it('codifica filtros, incluindo o status inativo, e pagina a partir de zero', async () => {
    fetchMock.mockResolvedValue(Response.json({ conteudo: [], total: 0, pagina: 0, tamanho: 20 }))
    await listarContas({ busca: '  matrícula + 1 ', role: 'USER', ativa: false })
    const url = new URL(fetchMock.mock.calls[0][0], 'https://teste.invalid')
    expect(url.pathname).toBe('/api/admin/contas')
    expect(Object.fromEntries(url.searchParams)).toEqual({
      busca: 'matrícula + 1', role: 'USER', ativa: 'false', pagina: '0', tamanho: '20',
    })
  })

  it('envia apenas os campos do contrato para criação, edição e senha', async () => {
    const senha = 'a'.repeat(8)
    const criacao = { ...papeis, matricula: 'conta.ficticia', senha }
    fetchMock.mockResolvedValueOnce(Response.json({ id: 2 }, { status: 201 }))
      .mockResolvedValueOnce(Response.json({ id: 2 }))
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
    await criarConta(criacao)
    await editarConta(2, papeis)
    await expect(redefinirSenha(2, senha)).resolves.toBeUndefined()
    expect(fetchMock.mock.calls.map(([url, init]) => [url, init.method, JSON.parse(init.body)])).toEqual([
      ['/api/admin/contas', 'POST', criacao],
      ['/api/admin/contas/2', 'PUT', papeis],
      ['/api/admin/contas/2/senha', 'PUT', { novaSenha: senha }],
    ])
  })

  it('revoga uma sessão opaca ou todas e aceita 204 sem tentar ler JSON', async () => {
    fetchMock.mockImplementation(async () => new Response(null, { status: 204 }))
    await expect(revogarSessoes(2, 'x/y?')).resolves.toBeUndefined()
    await expect(revogarSessoes(2)).resolves.toBeUndefined()
    expect(fetchMock.mock.calls.map(([url, init]) => [url, init.method, init.body])).toEqual([
      ['/api/admin/contas/2/sessoes/x%2Fy%3F', 'DELETE', undefined],
      ['/api/admin/contas/2/sessoes', 'DELETE', undefined],
    ])
  })

  it('exibe o detail de um conflito sem campos', async () => {
    fetchMock.mockResolvedValue(Response.json({ title: 'Conflito', detail: 'Último administrador ativo.' }, { status: 409 }))
    await expect(alterarStatusConta(2, false)).rejects.toMatchObject({
      status: 409, message: 'Último administrador ativo.',
    })
    expect(fetchMock).toHaveBeenCalledWith('/api/admin/contas/2/desativar', expect.objectContaining({ method: 'PATCH' }))
    expect(fetchMock.mock.calls[0][1].body).toBeUndefined()
  })

  it('limita a senha a 72 bytes UTF-8 e exige oito caracteres', () => {
    expect(validarSenha('a'.repeat(7))).toBeDefined()
    expect(validarSenha('🔑'.repeat(7))).toBeDefined()
    expect(validarSenha('🔑'.repeat(18))).toBeUndefined()
    expect(validarSenha('🔑'.repeat(18) + 'a')).toBeDefined()
  })
})
