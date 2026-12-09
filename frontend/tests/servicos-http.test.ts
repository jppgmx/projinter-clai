import { afterEach, expect, it, vi } from 'vitest'
import { atualizarCampo, listarResumosEstudantes } from '@/utils/estudantes'
import { arquivarEstudo, consultarEstudos, listarDocumentos, obterArquivoDocumento } from '@/utils/estudos-caso'
import { guardarToken } from '@/utils/api-client'

afterEach(() => vi.unstubAllGlobals())

it('envia a busca de estudantes no servidor e preserva a lista vazia', async () => {
  const http = vi.fn().mockResolvedValue(Response.json([]))
  vi.stubGlobal('fetch', http)
  guardarToken('token-de-teste')

  await expect(listarResumosEstudantes(' A & B ')).resolves.toEqual([])
  expect(http).toHaveBeenCalledWith('/api/estudantes?busca=A+%26+B', expect.anything())
  expect(http.mock.calls[0][1].headers.get('Authorization')).toBe('Bearer token-de-teste')
})

it('monta o PUT de estudante a partir do cadastro atual', async () => {
  const cadastro = {
    matricula: 'A 1', nomeEstudante: 'Pessoa Fictícia', curso: { idCurso: 1, nomeCurso: 'Curso' },
    turma: 'T1', periodoIngresso: '2026.1', dataNascimentoIdade: '18',
    telefoneEstudante: '123', emailEstudante: null, nomeResponsavel: null, estudosDeCaso: [],
  }
  const http = vi.fn()
    .mockResolvedValueOnce(Response.json(cadastro))
    .mockResolvedValueOnce(Response.json({ ...cadastro, telefoneEstudante: null }))
  vi.stubGlobal('fetch', http)

  await expect(atualizarCampo('A 1', 'telefoneEstudante', ' ')).resolves.toMatchObject({ telefoneEstudante: null })
  expect(http.mock.calls.map(([url]) => url)).toEqual(['/api/estudantes/A%201', '/api/estudantes/A%201'])
  const opcoes = http.mock.calls[1][1]
  expect(opcoes.method).toBe('PUT')
  const { estudosDeCaso: _historico, ...dados } = cadastro
  expect(JSON.parse(opcoes.body)).toEqual({ ...dados, telefoneEstudante: null, curso: { idCurso: 1 } })
})

it('mantém a busca de estudos por nome e encaminha o motivo de arquivamento', async () => {
  const estudo = { idEstudoCaso: 1, nomeEstudante: 'Pessoa Fictícia', matriculaEstudante: 'A1' }
  const situacao = { idEstudoCaso: 1, arquivado: true }
  const http = vi.fn()
    .mockResolvedValueOnce(Response.json([estudo]))
    .mockResolvedValueOnce(Response.json(situacao))
  vi.stubGlobal('fetch', http)

  await expect(consultarEstudos(' FICTÍCIA ')).resolves.toEqual([estudo])
  await expect(arquivarEstudo(1, 'Motivo de teste')).resolves.toEqual(situacao)
  expect(http).toHaveBeenLastCalledWith('/api/estudos-caso/1/arquivar', expect.objectContaining({
    method: 'PATCH', body: JSON.stringify({ motivo: 'Motivo de teste' }),
  }))
})

it('preserva o erro HTTP de documentos', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ detail: 'Acesso negado.' }, { status: 403 })))
  await expect(listarDocumentos(1)).rejects.toMatchObject({ status: 403, message: 'Acesso negado.' })
})

it.each(['visualizar', 'download'] as const)('autentica a requisição binária para %s', async (acao) => {
  const http = vi.fn().mockResolvedValue(new Response('arquivo de teste', { headers: { 'Content-Type': 'application/pdf' } }))
  vi.stubGlobal('fetch', http)
  guardarToken('token-de-teste')

  const arquivo = await obterArquivoDocumento(1, 2, acao)
  expect(arquivo.type).toBe('application/pdf')
  const [[url, opcoes]] = http.mock.calls
  expect(url).toBe(`/api/estudos-caso/1/documentos/2/${acao}`)
  expect(opcoes.headers.get('Authorization')).toBe('Bearer token-de-teste')
})

it('recusa HTML no lugar de um documento', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('<html></html>', { headers: { 'Content-Type': 'text/html' } })))
  await expect(obterArquivoDocumento(1, 2, 'visualizar')).rejects.toThrow('O servidor retornou uma resposta inesperada.')
})
