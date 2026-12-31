import { ListaPlanos } from "@/components/shared/ListaPlanos";
import { peasApi } from "@/services/peasService";

const config = {
  recurso: "peas",
  sigla: "PEA",
  api: peasApi,
  titulo: "Planos de ensino adaptados",
  descricao: "Para criar um PEA, abra o PEI do estudante.",
  rotuloTabela: "Planos de ensino encontrados",
  unidade: "plano",
  filtroComponente: true,
  vinculos: ["idPei"],
  coluna: { titulo: "Semestre", valor: (pea) => pea.semestreAno },
};

export function PeasListPage() {
  return <ListaPlanos config={config} />;
}
