import { apiClient } from '@/services/api'
export const estudosCasoApi = {
  listar(matricula) {
    const query = matricula?.trim() ? `?matricula=${encodeURIComponent(matricula.trim())}` : ''
    return apiClient.get(`/estudos-caso${query}`)
  },
  listarProfissionais() {
    return apiClient.get('/estudos-caso/profissionais')
  },
  abrir(payload) {
    return apiClient.post('/estudos-caso', payload)
  },
  obterPorId(idEstudoCaso) {
    return apiClient.get(`/estudos-caso/${idEstudoCaso}`)
  },
  atualizar(idEstudoCaso, payload) {
    return apiClient.put(`/estudos-caso/${idEstudoCaso}`, payload)
  },
  obterSituacao(idEstudoCaso) {
    return apiClient.get(`/estudos-caso/${idEstudoCaso}/situacao`)
  },
  arquivar(idEstudoCaso, motivo) {
    return apiClient.patch(`/estudos-caso/${idEstudoCaso}/arquivar`, {
      motivo,
    })
  },
  desarquivar(idEstudoCaso) {
    return apiClient.patch(`/estudos-caso/${idEstudoCaso}/desarquivar`)
  },
  trancar(idEstudoCaso, justificativa) {
    return apiClient.patch(`/estudos-caso/${idEstudoCaso}/trancar`, {
      justificativa,
    })
  },
  listarDocumentos(idEstudoCaso) {
    return apiClient.get(`/estudos-caso/${idEstudoCaso}/documentos`)
  },
  anexarDocumentos(idEstudoCaso, arquivos) {
    const formData = new FormData()
    arquivos.forEach((arquivo) => formData.append('arquivos', arquivo))
    return apiClient.postMultipart(`/estudos-caso/${idEstudoCaso}/documentos`, formData)
  },
  removerDocumento(idEstudoCaso, idDocumento) {
    return apiClient.delete(`/estudos-caso/${idEstudoCaso}/documentos/${idDocumento}`)
  },
  obterArquivoDocumento(idEstudoCaso, idDocumento, acao) {
    return apiClient.getBlob(`/estudos-caso/${idEstudoCaso}/documentos/${idDocumento}/${acao}`)
  },
}
