import { apiClient } from '@/services/api'
export const estudantesApi = {
  listarCursos: () => apiClient.get('/cursos'),
  consultar: (busca) => {
    const termo = busca?.trim()
    const query = termo ? `?${new URLSearchParams({ busca: termo }).toString()}` : ''
    return apiClient.get(`/estudantes${query}`)
  },
  consultarPagina: (filtros, pagina, tamanho = 10) => {
    const params = new URLSearchParams({ pagina: String(pagina), tamanho: String(tamanho) })
    for (const [campo, valor] of Object.entries(filtros)) {
      if (valor) params.set(campo, valor)
    }
    return apiClient.get(`/estudantes?${params}`)
  },
  detalhar: (matricula) => apiClient.get(`/estudantes/${encodeURIComponent(matricula)}`),
  registrar: (payload) => apiClient.post('/estudantes', payload),
  atualizar: (matricula, payload) =>
    apiClient.put(`/estudantes/${encodeURIComponent(matricula)}`, payload),
}
