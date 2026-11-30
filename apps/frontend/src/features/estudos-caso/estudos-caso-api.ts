import { apiClient } from '@/shared/api/api-client';
import type {
  AberturaEstudoCasoPayload,
  AtualizacaoEstudoCasoPayload,
  DocumentoResumo,
  EstudoCasoAberto,
  EstudoCasoEdicao,
  ProfissionalResponsavel,
  ResumoEstudoCaso,
  SituacaoEstudoCaso,
} from './types';

export const estudosCasoApi = {
  listar(matricula?: string): Promise<ResumoEstudoCaso[]> {
    const query = matricula?.trim()
      ? `?matricula=${encodeURIComponent(matricula.trim())}`
      : '';
    return apiClient.get<ResumoEstudoCaso[]>(`/estudos-caso${query}`);
  },

  listarProfissionais(): Promise<ProfissionalResponsavel[]> {
    return apiClient.get<ProfissionalResponsavel[]>('/estudos-caso/profissionais');
  },

  abrir(payload: AberturaEstudoCasoPayload): Promise<EstudoCasoAberto> {
    return apiClient.post<EstudoCasoAberto>('/estudos-caso', payload);
  },

  obterPorId(idEstudoCaso: number): Promise<EstudoCasoEdicao> {
    return apiClient.get<EstudoCasoEdicao>(`/estudos-caso/${idEstudoCaso}`);
  },

  atualizar(
    idEstudoCaso: number,
    payload: AtualizacaoEstudoCasoPayload,
  ): Promise<EstudoCasoEdicao> {
    return apiClient.put<EstudoCasoEdicao>(`/estudos-caso/${idEstudoCaso}`, payload);
  },

  obterSituacao(idEstudoCaso: number): Promise<SituacaoEstudoCaso> {
    return apiClient.get<SituacaoEstudoCaso>(`/estudos-caso/${idEstudoCaso}/situacao`);
  },

  arquivar(idEstudoCaso: number, motivo: string): Promise<SituacaoEstudoCaso> {
    return apiClient.patch<SituacaoEstudoCaso>(`/estudos-caso/${idEstudoCaso}/arquivar`, {
      motivo,
    });
  },

  desarquivar(idEstudoCaso: number): Promise<SituacaoEstudoCaso> {
    return apiClient.patch<SituacaoEstudoCaso>(`/estudos-caso/${idEstudoCaso}/desarquivar`);
  },

  trancar(idEstudoCaso: number, justificativa: string): Promise<SituacaoEstudoCaso> {
    return apiClient.patch<SituacaoEstudoCaso>(`/estudos-caso/${idEstudoCaso}/trancar`, {
      justificativa,
    });
  },

  listarDocumentos(idEstudoCaso: number): Promise<DocumentoResumo[]> {
    return apiClient.get<DocumentoResumo[]>(`/estudos-caso/${idEstudoCaso}/documentos`);
  },

  anexarDocumentos(idEstudoCaso: number, arquivos: File[]): Promise<DocumentoResumo[]> {
    const formData = new FormData();
    arquivos.forEach((arquivo) => formData.append('arquivos', arquivo));
    return apiClient.postMultipart<DocumentoResumo[]>(
      `/estudos-caso/${idEstudoCaso}/documentos`,
      formData,
    );
  },

  removerDocumento(idEstudoCaso: number, idDocumento: number): Promise<void> {
    return apiClient.delete(`/estudos-caso/${idEstudoCaso}/documentos/${idDocumento}`);
  },

  obterArquivoDocumento(
    idEstudoCaso: number,
    idDocumento: number,
    acao: 'visualizar' | 'download',
  ): Promise<Blob> {
    return apiClient.getBlob(
      `/estudos-caso/${idEstudoCaso}/documentos/${idDocumento}/${acao}`,
    );
  },
};
