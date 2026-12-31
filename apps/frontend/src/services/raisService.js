import { queryOptions } from "@tanstack/react-query";
import { apiClient } from "@/services/api";
import { acessoNegado } from "@/services/apiError";

const caminho = (id) => `/rais/${encodeURIComponent(id)}`;

export const raisApi = {
  listar: (filtros) => apiClient.get(`/rais?${filtros}`),
  criar: (pedido) => apiClient.post("/rais", pedido),
  consultar: (id) => apiClient.get(caminho(id)),
  editar: (id, dados) => apiClient.put(caminho(id), dados),
  arquivar: (id) => apiClient.delete(caminho(id)),
  ativar: (id) => apiClient.patch(`${caminho(id)}/ativar`),
};

export const consultaRai = (id) =>
  queryOptions({
    queryKey: ["rais", "detalhes", id],
    queryFn: () => raisApi.consultar(id),
    throwOnError: (erro) => acessoNegado(erro),
    retry: false,
  });
