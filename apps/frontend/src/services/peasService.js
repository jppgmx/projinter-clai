import { queryOptions } from "@tanstack/react-query";
import { apiClient } from "@/services/api";
import { acessoNegado } from "@/services/apiError";

const caminho = (id) => `/peas/${encodeURIComponent(id)}`;

export const peasApi = {
  listar: (filtros) => apiClient.get(`/peas?${filtros}`),
  criar: (pedido) => apiClient.post("/peas", pedido),
  consultar: (id) => apiClient.get(caminho(id)),
  editar: (id, dados) => apiClient.put(caminho(id), dados),
  arquivar: (id) => apiClient.delete(caminho(id)),
  ativar: (id) => apiClient.patch(`${caminho(id)}/ativar`),
};

export const consultaPea = (id) =>
  queryOptions({
    queryKey: ["peas", "detalhes", id],
    queryFn: () => peasApi.consultar(id),
    throwOnError: (erro) => acessoNegado(erro),
    retry: false,
  });
