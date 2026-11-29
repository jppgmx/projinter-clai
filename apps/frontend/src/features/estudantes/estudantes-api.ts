import { apiClient } from '@/shared/api/api-client'
import type {
  CursoEstudante,
  DetalhesEstudante,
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

  detalhar: (matricula: string) =>
    apiClient.get<DetalhesEstudante>(`/estudantes/${encodeURIComponent(matricula)}`),

  registrar: (payload: RegistroEstudantePayload) =>
    apiClient.post<ResumoEstudante>('/estudantes', payload),

  atualizar: (matricula: string, payload: RegistroEstudantePayload) =>
    apiClient.put<DetalhesEstudante>(`/estudantes/${encodeURIComponent(matricula)}`, payload),
}
