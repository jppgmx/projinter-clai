import { Campo } from '@/components/shared/Campo'
import { ORIGENS_ENCAMINHAMENTO } from '@/lib/camposEstudoCaso'

const ORIGENS = ORIGENS_ENCAMINHAMENTO.map((origem) => ({ valor: origem, rotulo: origem }))
export function CamposEstudoCaso({
  secoes,
  valores,
  erros,
  onChange,
  profissionais = [],
  desabilitado = false,
}) {
  function alterar(chave, valor) {
    onChange(chave, valor)
    if (chave === 'origemEncaminhamento' && valor !== 'Outro')
      onChange('origemEncaminhamentoOutro', '')
  }

  function renderizar(campo) {
    if (campo.conditionalOnOrigemOutro && valores.origemEncaminhamento !== 'Outro') return null
    const comum = {
      id: campo.key,
      label: `${campo.label}${campo.required ? ' *' : ''}`,
      required: campo.required,
      erro: erros[campo.key],
      value: valores[campo.key] ?? '',
      onChange: (evento) => alterar(campo.key, evento.target.value),
    }

    if (campo.type === 'select-profissional') {
      const id = valores[campo.key] ? Number(valores[campo.key]) : null
      const opcoes = profissionais.map((p) => ({
        valor: String(p.idProfissional),
        rotulo: `${p.nomeProfissional} — ${p.papelCargo}`,
      }))
      if (id != null && !profissionais.some((p) => p.idProfissional === id)) {
        opcoes.push({ valor: String(id), rotulo: `Profissional ${id} (indisponível)` })
      }
      const vazio = campo.key === 'idProfissionalResponsavel' ? 'Selecione' : 'Não informado'
      return <Campo key={campo.key} {...comum} tipo="select" opcoes={opcoes} vazio={vazio} />
    }
    if (campo.type === 'select-origem') {
      return <Campo key={campo.key} {...comum} tipo="select" opcoes={ORIGENS} vazio="Selecione" />
    }
    if (campo.type === 'input')
      return <Campo key={campo.key} {...comum} maxLength={campo.maxLength} />
    return <Campo key={campo.key} {...comum} tipo="textarea" larga dica={campo.hint} />
  }

  return (
    <fieldset disabled={desabilitado} className="min-w-0 space-y-6">
      <legend className="sr-only">Dados do estudo de caso</legend>
      {secoes.map((secao) => (
        <section
          key={secao.titulo}
          className="space-y-4 border-t border-clai-divider pt-5 first:border-t-0 first:pt-0"
        >
          <h3 className="text-[15px] font-semibold text-clai-ink">{secao.titulo}</h3>
          <div className="grid gap-4 md:grid-cols-2">{secao.campos.map(renderizar)}</div>
        </section>
      ))}
    </fieldset>
  )
}
