import { StatusBadge } from "@/components/shared/StatusBadge";

/** Identificação do estudante e situação de um plano (PEI ou PEA). */
export function CabecalhoPlano({ nome, matricula, detalhe, ativo }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-clai-subtle p-3">
      <div className="min-w-0 wrap-anywhere">
        <p className="font-semibold">
          {nome} · {matricula}
        </p>
        <p className="text-sm text-clai-text">{detalhe}</p>
      </div>
      <StatusBadge variant={ativo ? "progress" : "neutral"} label={ativo ? "Ativo" : "Arquivado"} />
    </div>
  );
}
