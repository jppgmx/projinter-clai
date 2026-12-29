import { Campo } from "@/components/shared/Campo";
import { FormSection } from "@/components/shared/FormSection";
import { camposPea, gruposPea, valorDeExibicao } from "@/lib/camposPea";

export function SecoesPea({ dados, erros, leitura = false }) {
  return (
    <div className="grid gap-3 @3xl:grid-cols-2">
      {gruposPea.map((grupo) => (
        <FormSection key={grupo.titulo} title={grupo.titulo}>
          {grupo.campos.map((campo) => {
            const valor = dados?.[campo];
            if (leitura)
              return (
                <div key={campo} className="min-w-0">
                  <p className="clai-label">{camposPea[campo].rotulo}</p>
                  <p className="whitespace-pre-wrap wrap-anywhere">{valorDeExibicao(campo, valor)}</p>
                </div>
              );
            const { rotulo, max, obrigatorio, dica, area, data } = camposPea[campo];
            return (
              <Campo
                key={campo}
                id={campo}
                label={obrigatorio ? `${rotulo} *` : rotulo}
                tipo={area ? "textarea" : "input"}
                type={data ? "date" : undefined}
                maxLength={max}
                defaultValue={valor ?? ""}
                dica={dica}
                erro={erros?.[campo] ?? erros?.[`dados.${campo}`]}
              />
            );
          })}
        </FormSection>
      ))}
    </div>
  );
}
