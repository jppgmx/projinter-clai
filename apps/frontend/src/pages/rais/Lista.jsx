import { ListaPlanos } from "@/components/shared/ListaPlanos";
import { dataBr } from "@/lib/camposRai";
import { raisApi } from "@/services/raisService";

const config = {
  recurso: "rais",
  sigla: "RAI",
  api: raisApi,
  titulo: "Relatórios de acompanhamento individualizado",
  descricao: "Para criar um RAI, abra o PEA do estudante.",
  rotuloTabela: "Relatórios encontrados",
  unidade: "relatório",
  vinculos: ["idPei", "idPea"],
  coluna: { titulo: "Data", valor: (rai) => dataBr(rai.dataRelatorio) },
};

export function RaisListPage() {
  return <ListaPlanos config={config} />;
}
