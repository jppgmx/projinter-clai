import { apiClient } from '@/services/api'
export const estudantesApi = {
  listarCursos: () => apiClient.get('/cursos'),
  consultar: (busca) => {
    const termo = busca?.trim()
    const query = termo ? `?${new URLSearchParams({ busca: termo }).toString()}` : ''
    return apiClient.get(`/estudantes${query}`)
  },
  detalhar: (matricula) => apiClient.get(`/estudantes/${encodeURIComponent(matricula)}`),
  registrar: (payload) => apiClient.post('/estudantes', payload),
  atualizar: (matricula, payload) =>
    apiClient.put(`/estudantes/${encodeURIComponent(matricula)}`, payload),
}
