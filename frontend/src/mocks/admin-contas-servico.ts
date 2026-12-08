import type { ContaListada, CriacaoConta, EdicaoConta, FiltrosContas, SessaoConta } from '@/types/admin'
import { ApiError } from '@/utils/api-client'
import { IDENTIDADE_MOCK } from './auth'

const agora = new Date().toISOString()
const contas: ContaListada[] = [
  { ...IDENTIDADE_MOCK, role: 'ADMIN', papeisSetoriais: ['Administração'], ativa: true, ultimoAcessoEm: agora },
  { id: 2, matricula: 'usuario.teste', role: 'USER', papeisSetoriais: ['Apoio'], ativa: true, ultimoAcessoEm: agora },
  { id: 3, matricula: 'inativo.teste', role: 'USER', papeisSetoriais: ['Apoio'], ativa: false, ultimoAcessoEm: null },
]
const sessoes = new Map<number, SessaoConta[]>([1, 2].map((id) => [id, [
  { id: `mock-${id}`, criadaEm: agora, ultimaAtividadeEm: agora, ativa: true },
]]))
let proximoId = 4

function obter(id: number) {
  const conta = contas.find((item) => item.id === id)
  if (!conta) throw new ApiError('Conta não encontrada.', 404)
  return conta
}

function protegerPropria(id: number) {
  if (id === IDENTIDADE_MOCK.id) throw new ApiError('Operação indisponível na própria conta.', 409)
}

function revogar(id: number, sessaoId?: string) {
  for (const sessao of sessoes.get(id) ?? []) {
    if (sessaoId === undefined || sessao.id === sessaoId) sessao.ativa = false
  }
}

export async function listarContas({ busca, role, ativa, pagina = 0, tamanho = 20 }: FiltrosContas = {}, _signal?: AbortSignal) {
  const termo = busca?.trim().toLocaleLowerCase('pt-BR') ?? ''
  const filtradas = contas.filter((conta) =>
    conta.matricula.toLocaleLowerCase('pt-BR').includes(termo) &&
    (!role || conta.role === role) &&
    (ativa === undefined || conta.ativa === ativa),
  ).sort((a, b) => a.matricula.localeCompare(b.matricula, 'pt-BR'))
  return { conteudo: structuredClone(filtradas.slice(pagina * tamanho, (pagina + 1) * tamanho)), pagina, tamanho, total: filtradas.length }
}

export async function criarConta({ matricula, role, papeisSetoriais }: CriacaoConta) {
  if (contas.some((conta) => conta.matricula === matricula)) {
    throw new ApiError('Já existe uma conta com essa matrícula.', 409)
  }
  const conta = { id: proximoId++, matricula, role, papeisSetoriais, ativa: true, ultimoAcessoEm: null }
  contas.push(structuredClone(conta))
  return conta
}

export async function editarConta(id: number, dados: EdicaoConta) {
  const conta = obter(id)
  if (dados.role !== 'ADMIN') protegerPropria(id)
  Object.assign(conta, structuredClone(dados))
  revogar(id)
  if (id === IDENTIDADE_MOCK.id) {
    IDENTIDADE_MOCK.papeisSetoriais = [...dados.papeisSetoriais]
    window.dispatchEvent(new Event('clai:sessao-invalida'))
  }
  return structuredClone(conta)
}

export async function alterarStatusConta(id: number, ativa: boolean) {
  const conta = obter(id)
  if (!ativa) {
    protegerPropria(id)
    revogar(id)
  }
  conta.ativa = ativa
  return structuredClone(conta)
}

export async function listarSessoes(id: number, _signal?: AbortSignal) {
  obter(id)
  return structuredClone(sessoes.get(id) ?? [])
}

export async function revogarSessoes(id: number, sessaoId?: string) {
  obter(id)
  protegerPropria(id)
  revogar(id, sessaoId)
}

export async function redefinirSenha(id: number, _novaSenha: string) {
  await revogarSessoes(id)
}
