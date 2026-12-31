import { useRef, useState } from "react";
import { Campo } from "@/components/shared/Campo";
import { FormSection } from "@/components/shared/FormSection";
import { Button } from "@/components/ui/button";
import { gruposRai, niveis, textosRai } from "@/lib/camposRai";

export function CamposRai({ dados, erros, hoje }) {
  const erro = (chave) => erros[chave] ?? erros[`dados.${chave}`];
  const campo = (id, label, valor, extras) => (
    <Campo key={id} id={id} label={label} defaultValue={valor ?? ""} erro={erro(id)} maxLength={10000} tipo="textarea" {...extras} />
  );
  return (
    <div className="grid gap-3 @3xl:grid-cols-2">
      {gruposRai.map((grupo) => (
        <FormSection key={grupo.campo} title={grupo.titulo}>
          <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
            {grupo.opcoes.map(({ valor, rotulo }) => (
              <label key={valor} className="flex items-center gap-2">
                <input type="checkbox" name={`${grupo.campo}.tipos`} value={valor} defaultChecked={dados?.[grupo.campo].tipos.includes(valor)} />
                {rotulo}
              </label>
            ))}
          </div>
          {campo(`${grupo.campo}.outros`, "Descrição de Outros", dados?.[grupo.campo].outros, {
            tipo: "input",
            maxLength: 255,
            erro: erro(`${grupo.campo}.outros`) ?? erro(`${grupo.campo}.outrosDescrito`),
          })}
          {campo(`${grupo.campo}.comentario`, "Comentário", dados?.[grupo.campo].comentario)}
        </FormSection>
      ))}
      <FormSection title="Avaliação geral">
        {Object.entries(textosRai).map(([id, rotulo]) => campo(id, rotulo, dados?.[id]))}
        {campo("dataRelatorio", "Data do relatório", dados?.dataRelatorio, { tipo: "input", type: "date", max: hoje, maxLength: undefined })}
      </FormSection>
      <Habilidades iniciais={dados?.habilidadesDesenvolvidas ?? []} campo={campo} />
    </div>
  );
}

function Habilidades({ iniciais, campo }) {
  const [itens, setItens] = useState(() => iniciais.map((item, chave) => ({ ...item, chave })));
  const proxima = useRef(iniciais.length);

  function subir(indice) {
    setItens((atual) => {
      const copia = [...atual];
      [copia[indice - 1], copia[indice]] = [copia[indice], copia[indice - 1]];
      return copia;
    });
  }

  return (
    <FormSection title="Habilidades desenvolvidas" className="@3xl:col-span-2">
      {itens.map((item, indice) => {
        const base = `habilidadesDesenvolvidas[${indice}]`;
        return (
          <div key={item.chave} className="space-y-3 rounded-lg bg-clai-subtle p-3">
            {campo(`${base}.habilidadeDesenvolvida`, `Habilidade ${indice + 1} *`, item.habilidadeDesenvolvida)}
            {campo(`${base}.nivelAprendizado`, `Nível de aprendizado ${indice + 1} *`, item.nivelAprendizado, {
              tipo: "select",
              vazio: "Selecione",
              opcoes: niveis,
              maxLength: undefined,
            })}
            {campo(`${base}.observacoes`, `Observações ${indice + 1}`, item.observacoes)}
            <div className="flex justify-end gap-2">
              <Button type="button" variant="clai-outline" disabled={!indice} onClick={() => subir(indice)}>
                Mover para cima
              </Button>
              <Button type="button" variant="clai-outline" onClick={() => setItens((atual) => atual.filter((i) => i.chave !== item.chave))}>
                Remover
              </Button>
            </div>
          </div>
        );
      })}
      <Button type="button" variant="clai-outline" onClick={() => {
        const chave = proxima.current++;
        setItens((atual) => [...atual, { chave }]);
      }}>
        Adicionar habilidade
      </Button>
    </FormSection>
  );
}
