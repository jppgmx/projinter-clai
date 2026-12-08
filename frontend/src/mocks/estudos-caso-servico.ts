import { ESTUDOS, PROFISSIONAIS } from '@/mocks/estudos'
import type {
  AtualizacaoEstudo, DocumentoEstudo, EstudoAberto, EstudoCaso, NovoEstudo, RegistroEstudo,
  ResumoEstudo, SituacaoEstudo, StatusEstudo,
} from '@/types/estudos'
import {
  CAMPOS_OBRIGATORIOS, CAMPOS_SIM_NAO, CHAVES_PROFISSIONAL, CHAVES_TEXTO, LIMITES,
  ORIGENS_ENCAMINHAMENTO, rotuloStatus, validarSimComDescricao,
} from '@/utils/campos-estudo-caso'
import { detalharEstudante } from './estudantes-servico'
import { atraso, falha } from '@/utils/simulacao'

const MAX_ARQUIVOS = 10
const MAX_BYTES = 10 * 1024 * 1024

// Texto de bloqueio é do mock; o backend decide a mensagem real.
const MOTIVO_BLOQUEIO: Record<string, string> = {
  ARQUIVADO: 'Estudo arquivado: desarquive para voltar a editar.',
  TRANCADO: 'Estudo trancado: a edição está bloqueada.',
  FINALIZADO: 'Estudo finalizado: a edição está bloqueada.',
}

const camposVazios = (): Record<string, string | null> => Object.fromEntries(CHAVES_TEXTO.map((c) => [c, null]))
const profissionaisVazios = (): Record<string, number | null> => Object.fromEntries(CHAVES_PROFISSIONAL.map((c) => [c, null]))

// Todo estudo guarda todas as chaves (null quando não preenchida), como o servidor devolveria.
let base: RegistroEstudo[] = structuredClone(ESTUDOS).map((r) => ({
  ...r,
  campos: { ...camposVazios(), ...r.campos },
  profissionais: { ...profissionaisVazios(), ...r.profissionais },
}))
const hoje = () => new Date().toISOString().slice(0, 10)
const proximo = (ids: number[]) => Math.max(0, ...ids) + 1
const naoEncontrado = () => falha('Estudo de caso não encontrado.')
const buscar = (id: number) => base.find((r) => r.idEstudoCaso === id)

// Se mais de um estado valer ao mesmo tempo, a ordem abaixo decide (regra não documentada).
function derivar(r: RegistroEstudo): EstudoCaso {
  const s = r.situacao
  const status: StatusEstudo = s.arquivado ? 'ARQUIVADO' : s.trancado ? 'TRANCADO' : s.dataFechamento ? 'FINALIZADO' : 'EM_ANDAMENTO'
  const editavel = status === 'EM_ANDAMENTO'
  return {
    idEstudoCaso: r.idEstudoCaso, matriculaEstudante: r.matriculaEstudante, nomeEstudante: r.nomeEstudante,
    campos: r.campos, profissionais: r.profissionais,
    arquivado: s.arquivado, trancado: s.trancado, dataFechamento: s.dataFechamento,
    status, editavel, motivoBloqueio: editavel ? null : (MOTIVO_BLOQUEIO[status] ?? null),
  }
}

function resumir(r: RegistroEstudo): ResumoEstudo {
  const { status, editavel } = derivar(r)
  return {
    idEstudoCaso: r.idEstudoCaso, matriculaEstudante: r.matriculaEstudante, nomeEstudante: r.nomeEstudante,
    periodoLetivo: r.campos.periodoLetivo ?? '', status, editavel,
  }
}

const situacaoDe = (r: RegistroEstudo): SituacaoEstudo => ({
  idEstudoCaso: r.idEstudoCaso, matriculaEstudante: r.matriculaEstudante, ...r.situacao,
})

export const listarEstudos = () => atraso(base.map(resumir))

export function consultarEstudos(busca = '') {
  const termo = busca.trim().toLowerCase()
  const filtrados = base.filter((r) => !termo || r.nomeEstudante.toLowerCase().includes(termo) || r.matriculaEstudante.includes(termo))
  return atraso(filtrados.map(resumir))
}

export const listarProfissionais = () => atraso(PROFISSIONAIS)

export function detalharEstudo(id: number) {
  const r = buscar(id)
  return r ? atraso(derivar(r)) : naoEncontrado()
}

/** Valida um valor de texto contra as regras do campo. Devolve a mensagem de erro, se houver. */
function erroDoCampo(chave: string, valor: string): string | null {
  if (!valor && CAMPOS_OBRIGATORIOS.includes(chave)) return 'Este campo é obrigatório.'
  const limite = LIMITES[chave]
  if (limite && valor.length > limite) return `Máximo de ${limite} caracteres.`
  if (chave === 'origemEncaminhamento' && valor && !(ORIGENS_ENCAMINHAMENTO as readonly string[]).includes(valor)) return 'Origem inválida.'
  if (CAMPOS_SIM_NAO.includes(chave) && valor && !validarSimComDescricao(valor)) return 'Se informar Sim, descreva quais.'
  return null
}

export async function atualizarEstudo(id: number, parte: AtualizacaoEstudo) {
  const r = buscar(id)
  if (!r) return naoEncontrado()
  const estado = derivar(r)
  if (!estado.editavel) return falha(estado.motivoBloqueio ?? 'Edição bloqueada.')

  const campos = { ...r.campos }
  for (const [chave, bruto] of Object.entries(parte.campos)) {
    if (!CHAVES_TEXTO.includes(chave)) return falha('Campo desconhecido.')
    const valor = (bruto ?? '').trim()
    // "Especifique a origem" só é exigido quando a origem é "Outro". Como cada campo é salvo
    // sozinho, escolher "Outro" antes de especificar é permitido.
    const origemFinal = 'origemEncaminhamento' in parte.campos ? (parte.campos.origemEncaminhamento ?? '').trim() : r.campos.origemEncaminhamento
    const ignorar = chave === 'origemEncaminhamentoOutro' && origemFinal !== 'Outro'
    const erro = ignorar ? null : erroDoCampo(chave, valor)
    if (erro) return falha(erro)
    campos[chave] = valor || null
  }
  if (campos.origemEncaminhamento !== 'Outro') campos.origemEncaminhamentoOutro = null

  const profissionais = { ...r.profissionais }
  for (const [chave, idProfissional] of Object.entries(parte.profissionais)) {
    if (!CHAVES_PROFISSIONAL.includes(chave)) return falha('Campo desconhecido.')
    if (idProfissional === null && CAMPOS_OBRIGATORIOS.includes(chave)) return falha('Este campo é obrigatório.')
    if (idProfissional !== null && !PROFISSIONAIS.some((p) => p.idProfissional === idProfissional)) return falha('Profissional inválido.')
    profissionais[chave] = idProfissional
  }

  r.campos = campos
  r.profissionais = profissionais
  return atraso(derivar(r))
}

const OBRIGATORIOS_ABERTURA: (keyof NovoEstudo)[] = [
  'matriculaEstudante', 'periodoLetivo', 'datasAtendimentoAnamnese', 'origemEncaminhamento', 'motivoPrincipal',
  'deficienciaNecessidadeInformada', 'docsComprobatoriosFlagQuais', 'condicaoAssociadaFlagQuais', 'medicacaoContinuaFlagQuais',
]

export async function criarEstudo(dados: NovoEstudo): Promise<EstudoAberto> {
  const valores = dados as unknown as Record<string, string | null>
  const lido = (chave: string) => (valores[chave] ?? '').trim()
  if (OBRIGATORIOS_ABERTURA.some((chave) => !lido(chave))) return falha('Preencha todos os campos obrigatórios.')
  if (dados.origemEncaminhamento === 'Outro' && !lido('origemEncaminhamentoOutro')) return falha('Descreva a outra origem do encaminhamento.')
  for (const chave of ['origemEncaminhamento', ...Object.keys(LIMITES), ...CAMPOS_SIM_NAO]) {
    const erro = lido(chave) ? erroDoCampo(chave, lido(chave)) : null
    if (erro) return falha(erro)
  }
  const profissional = PROFISSIONAIS.find((p) => p.idProfissional === dados.idProfissionalResponsavel)
  if (!profissional) return falha('Selecione um profissional válido.')
  const estudante = await detalharEstudante(dados.matriculaEstudante.trim())

  const campos = camposVazios()
  for (const chave of CHAVES_TEXTO) {
    if (lido(chave)) campos[chave] = lido(chave)
  }
  if (dados.origemEncaminhamento !== 'Outro') campos.origemEncaminhamentoOutro = null

  const registro: RegistroEstudo = {
    idEstudoCaso: proximo(base.map((r) => r.idEstudoCaso)),
    matriculaEstudante: estudante.matricula,
    nomeEstudante: estudante.nomeEstudante,
    campos,
    profissionais: profissionaisVazios(),
    situacao: { arquivado: false, dataArquivamento: null, motivoArquivamento: null, trancado: false, dataTrancamento: null, justificativaTrancamento: null, dataFechamento: null },
    documentos: [],
  }
  registro.profissionais.idProfissionalResponsavel = profissional.idProfissional
  base = [...base, registro]
  return atraso({
    idEstudoCaso: registro.idEstudoCaso, matriculaEstudante: registro.matriculaEstudante,
    periodoLetivo: campos.periodoLetivo ?? '', profissionalResponsavel: profissional.nomeProfissional,
    status: 'EM_ANDAMENTO' as const, statusDescricao: rotuloStatus('EM_ANDAMENTO'),
  })
}

export function obterSituacao(id: number) {
  const r = buscar(id)
  return r ? atraso(situacaoDe(r)) : naoEncontrado()
}

export function arquivarEstudo(id: number, motivo: string) {
  const r = buscar(id)
  if (!r) return naoEncontrado()
  if (r.situacao.arquivado) return falha('Este estudo já está arquivado.')
  if (!motivo.trim()) return falha('Informe o motivo do arquivamento.')
  Object.assign(r.situacao, { arquivado: true, dataArquivamento: hoje(), motivoArquivamento: motivo.trim() })
  return atraso(situacaoDe(r))
}

export function desarquivarEstudo(id: number) {
  const r = buscar(id)
  if (!r) return naoEncontrado()
  if (!r.situacao.arquivado) return falha('Este estudo não está arquivado.')
  Object.assign(r.situacao, { arquivado: false, dataArquivamento: null, motivoArquivamento: null })
  return atraso(situacaoDe(r))
}

export function trancarEstudo(id: number, justificativa: string) {
  const r = buscar(id)
  if (!r) return naoEncontrado()
  const s = r.situacao
  if (s.arquivado) return falha('Estudo arquivado não pode ser trancado.')
  if (s.trancado) return falha('Este estudo já está trancado.')
  if (s.dataFechamento) return falha('Estudo finalizado não pode ser trancado.')
  if (!justificativa.trim()) return falha('Informe a justificativa do trancamento.')
  Object.assign(s, { trancado: true, dataTrancamento: hoje(), justificativaTrancamento: justificativa.trim() })
  return atraso(situacaoDe(r))
}

export function listarDocumentos(id: number) {
  const r = buscar(id)
  return r ? atraso(r.documentos) : naoEncontrado()
}

export function anexarDocumentos(id: number, arquivos: File[]) {
  const r = buscar(id)
  if (!r) return naoEncontrado()
  const estado = derivar(r)
  if (!estado.editavel) return falha(estado.motivoBloqueio ?? 'Edição bloqueada.')
  if (arquivos.length === 0 || arquivos.length > MAX_ARQUIVOS || arquivos.some((a) => a.size === 0 || a.size > MAX_BYTES)) {
    return falha('Selecione de 1 a 10 arquivos não vazios, com até 10 MB cada.')
  }
  const primeiro = proximo(base.flatMap((x) => x.documentos.map((d) => d.idDocumento)))
  const novos: DocumentoEstudo[] = arquivos.map((a, i) => ({
    idDocumento: primeiro + i, nomeArquivo: a.name, tipoMime: a.type || 'application/octet-stream',
    tamanhoBytes: a.size, dataUpload: hoje(),
  }))
  r.documentos = [...r.documentos, ...novos]
  return atraso(r.documentos)
}

export function removerDocumento(id: number, idDocumento: number) {
  const r = buscar(id)
  if (!r) return naoEncontrado()
  const estado = derivar(r)
  if (!estado.editavel) return falha(estado.motivoBloqueio ?? 'Edição bloqueada.')
  if (!r.documentos.some((d) => d.idDocumento === idDocumento)) return falha('Documento não encontrado.')
  r.documentos = r.documentos.filter((d) => d.idDocumento !== idDocumento)
  return atraso(r.documentos)
}

export const listarEstudosDoEstudante = (matricula: string) =>
  atraso(base.filter((r) => r.matriculaEstudante === matricula).map(resumir))

export function obterArquivoDocumento(_id: number, _idDocumento: number, _acao: 'visualizar' | 'download'): Promise<Blob> {
  return falha('O conteúdo dos documentos está disponível somente no modo conectado ao servidor.')
}
