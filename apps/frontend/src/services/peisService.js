import { queryOptions } from "@tanstack/react-query";
import { apiClient } from "@/services/api";
import { acessoNegado } from "@/services/apiError";

const caminho = (id) => `/peis/${encodeURIComponent(id)}`;

export const peisApi = {
  listar: (filtros) => apiClient.get(`/peis?${filtros}`),
  criar: (pedido) => apiClient.post("/peis", pedido),
  consultar: (id) => apiClient.get(caminho(id)),
  editar: (id, dados) => apiClient.put(caminho(id), dados),
  arquivar: (id) => apiClient.delete(caminho(id)),
  ativar: (id) => apiClient.patch(`${caminho(id)}/ativar`),
};

export const consultaPei = (id) =>
  queryOptions({
    queryKey: ["peis", "detalhes", id],
    queryFn: () => peisApi.consultar(id),
    throwOnError: (erro) => acessoNegado(erro),
    retry: false,
  });
