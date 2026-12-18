import { apiClient } from '@/shared/api/api-client'
import type {
  CursoEstudante,
  DetalhesEstudante,
  PaginaEstudantes,
  RegistroEstudantePayload,
  ResumoEstudante,
} from './types'

export const estudantesApi = {
  listarCursos: () => apiClient.get<CursoEstudante[]>('/cursos'),

  consultar: (busca?: string) => {
    const termo = busca?.trim()
    const query = termo ? `?${new URLSearchParams({ busca: termo }).toString()}` : ''
    return apiClient.get<ResumoEstudante[]>(`/estudantes${query}`)
  },

  consultarPagina: (filtros: { busca: string; turma: string; idCurso: string }, pagina: number) => {
    const params = new URLSearchParams({ pagina: String(pagina), tamanho: '10' })
    for (const [campo, valor] of Object.entries(filtros)) {
      if (valor) params.set(campo, valor)
    }
    return apiClient.get<PaginaEstudantes>(`/estudantes?${params}`)
  },

  detalhar: (matricula: string) =>
    apiClient.get<DetalhesEstudante>(`/estudantes/${encodeURIComponent(matricula)}`),

  registrar: (payload: RegistroEstudantePayload) =>
    apiClient.post<ResumoEstudante>('/estudantes', payload),

  atualizar: (matricula: string, payload: RegistroEstudantePayload) =>
    apiClient.put<DetalhesEstudante>(`/estudantes/${encodeURIComponent(matricula)}`, payload),
}
