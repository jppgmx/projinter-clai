import { FormSection } from "@/components/shared/FormSection";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { camposPei, secoesPei } from "@/lib/camposPei";

export function SituacaoPei({ ativo }) {
  return (
    <StatusBadge
      variant={ativo ? "progress" : "neutral"}
      label={ativo ? "Ativo" : "Arquivado"}
    />
  );
}

export function IdentificacaoPei({ pei }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-clai-subtle p-3">
      <div className="min-w-0 wrap-anywhere">
        <p className="font-semibold">
          {pei.nomeEstudante} · {pei.matriculaEstudante}
        </p>
        <p className="text-sm text-clai-text">
          {pei.nomeCurso} · {pei.periodoLetivo}
        </p>
      </div>
      <SituacaoPei ativo={pei.ativo} />
    </div>
  );
}

export function SecoesPei({ pei, leitura, erros }) {
  return (
    <div className="grid gap-3 @3xl:grid-cols-2">
      {secoesPei.map((campo, indice) => {
        const erro = erros?.[campo] ?? erros?.[`dados.${campo}`];
        const valor = pei?.dados[campo];
        return (
          <FormSection
            key={campo}
            title={`${indice + 1}. ${camposPei[campo]}${leitura ? "" : " *"}`}
            className={campo === "propostasAdaptacoes" ? "col-span-full" : ""}
          >
            {leitura ? (
              <p className="whitespace-pre-wrap wrap-anywhere">
                {valor || "Não informado"}
              </p>
            ) : (
              <>
                <textarea
                  name={campo}
                  required
                  aria-label={camposPei[campo]}
                  aria-invalid={Boolean(erro)}
                  aria-describedby={erro ? `${campo}-erro` : undefined}
                  className="clai-field block"
                  rows={4}
                  maxLength={10000}
                  defaultValue={valor ?? ""}
                />
                {erro && (
                  <p id={`${campo}-erro`} className="text-sm text-red-700">
                    {erro}
                  </p>
                )}
              </>
            )}
          </FormSection>
        );
      })}
    </div>
  );
}
