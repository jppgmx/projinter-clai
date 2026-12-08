import type {
  AtualizacaoEstudo, DocumentoEstudo, EstudoAberto, EstudoCaso, NovoEstudo,
  Profissional, ResumoEstudo, SituacaoEstudo,
} from '@/types/estudos'
import { apiClient } from '@/utils/api-client'

export const listarEstudos = () => apiClient.get<ResumoEstudo[]>('/estudos-caso')

export async function consultarEstudos(busca = ''): Promise<ResumoEstudo[]> {
  const estudos = await listarEstudos()
  const termo = busca.trim().toLowerCase()
  if (!termo) return estudos
  return estudos.filter((r) => r.nomeEstudante.toLowerCase().includes(termo) || r.matriculaEstudante.includes(termo))
}

export const listarProfissionais = () => apiClient.get<Profissional[]>('/estudos-caso/profissionais')

export function detalharEstudo(id: number): Promise<EstudoCaso> {
  return apiClient.get<EstudoCaso>(`/estudos-caso/${id}`)
}

export function atualizarEstudo(id: number, parte: AtualizacaoEstudo): Promise<EstudoCaso> {
  return apiClient.put<EstudoCaso>(`/estudos-caso/${id}`, parte)
}

export async function criarEstudo(dados: NovoEstudo): Promise<EstudoAberto> {
  const { profissionalResponsavel, ...estudo } = await apiClient.post<
    Omit<EstudoAberto, 'profissionalResponsavel'> & { profissionalResponsavel: Profissional }
  >('/estudos-caso', dados)
  return { ...estudo, profissionalResponsavel: profissionalResponsavel.nomeProfissional }
}

export function obterSituacao(id: number): Promise<SituacaoEstudo> {
  return apiClient.get<SituacaoEstudo>(`/estudos-caso/${id}/situacao`)
}

export function arquivarEstudo(id: number, motivo: string): Promise<SituacaoEstudo> {
  return apiClient.patch<SituacaoEstudo>(`/estudos-caso/${id}/arquivar`, { motivo })
}

export function desarquivarEstudo(id: number): Promise<SituacaoEstudo> {
  return apiClient.patch<SituacaoEstudo>(`/estudos-caso/${id}/desarquivar`)
}

export function trancarEstudo(id: number, justificativa: string): Promise<SituacaoEstudo> {
  return apiClient.patch<SituacaoEstudo>(`/estudos-caso/${id}/trancar`, { justificativa })
}

export function listarDocumentos(id: number): Promise<DocumentoEstudo[]> {
  return apiClient.get<DocumentoEstudo[]>(`/estudos-caso/${id}/documentos`)
}

export function anexarDocumentos(id: number, arquivos: File[]): Promise<DocumentoEstudo[]> {
  const formulario = new FormData()
  for (const arquivo of arquivos) formulario.append('arquivos', arquivo)
  return apiClient.postMultipart<DocumentoEstudo[]>(`/estudos-caso/${id}/documentos`, formulario)
}

export async function removerDocumento(id: number, idDocumento: number): Promise<DocumentoEstudo[]> {
  await apiClient.delete(`/estudos-caso/${id}/documentos/${idDocumento}`)
  return listarDocumentos(id)
}

export function listarEstudosDoEstudante(matricula: string): Promise<ResumoEstudo[]> {
  return apiClient.get<ResumoEstudo[]>(`/estudos-caso?${new URLSearchParams({ matricula })}`)
}

export function obterArquivoDocumento(id: number, idDocumento: number, acao: 'visualizar' | 'download'): Promise<Blob> {
  return apiClient.getBlob(`/estudos-caso/${id}/documentos/${idDocumento}/${acao}`)
}
