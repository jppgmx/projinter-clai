import type { CampoEstudante, Curso, DetalhesEstudanteApi, Estudante, NovoEstudante, ResumoEstudante } from '@/types/estudantes'
import { apiClient } from '@/utils/api-client'

export const listarCursos = () => apiClient.get<Curso[]>('/cursos')

export function listarResumosEstudantes(busca = ''): Promise<ResumoEstudante[]> {
  const termo = busca.trim()
  const query = termo ? `?${new URLSearchParams({ busca: termo })}` : ''
  return apiClient.get<ResumoEstudante[]>(`/estudantes${query}`)
}

export async function listarEstudantes(busca = ''): Promise<Estudante[]> {
  const resumos = await listarResumosEstudantes(busca)

  // A listagem do backend traz resumos. O contrato deste serviço devolve cadastros completos.
  return Promise.all(resumos.map(({ matricula }) => detalharEstudante(matricula)))
}

export async function detalharEstudante(matricula: string): Promise<Estudante> {
  const { estudosDeCaso: _historico, ...estudante } =
    await apiClient.get<DetalhesEstudanteApi>(`/estudantes/${encodeURIComponent(matricula)}`)
  return estudante
}

export async function atualizarCampo(matricula: string, campo: CampoEstudante, valor: string): Promise<Estudante> {
  const { curso, ...estudante } = await detalharEstudante(matricula)
  return apiClient.put<Estudante>(`/estudantes/${encodeURIComponent(matricula)}`, {
    ...estudante,
    curso: { idCurso: curso.idCurso },
    [campo]: valor.trim() || null,
  })
}

export function criarEstudante(dados: NovoEstudante): Promise<Estudante> {
  const { idCurso, ...registro } = dados
  return apiClient.post<Estudante>('/estudantes', { ...registro, curso: { idCurso } })
}
