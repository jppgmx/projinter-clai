import { FormSection } from '@/components/shared/FormSection'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ApiError } from '@/services/apiError'
import { CardSecao } from '@/components/shared/CardSecao'
import { StateMessage } from '@/components/shared/StateMessage'
import { Button } from '@/components/ui/button'
const secoes = [
  {
    titulo: 'Período',
    campos: [['periodoLetivo', 'Período letivo']],
  },
  {
    titulo: 'Saúde e apoio',
    campos: [
      ['comorbidadeRelevanteFlagQuais', 'Comorbidades relevantes'],
      ['medicacaoContinuaFlagQuais', 'Medicação contínua'],
      ['frequentaServicosApoioFlagQuais', 'Serviços de apoio frequentados'],
      ['apresentouDocsComprobatoriosFlagQuais', 'Documentos comprobatórios apresentados'],
    ],
  },
  {
    titulo: 'Acompanhamento',
    campos: [
      ['identificacaoNecessidadesConsideracoes', 'Necessidades e considerações'],
      ['relatoAvancosDificuldadesPotencialidades', 'Avanços, dificuldades e potencialidades'],
      ['principaisDemandasCaso', 'Principais demandas do caso'],
      ['propostasIniciaisIntervencao', 'Propostas iniciais de intervenção'],
    ],
  },
  {
    titulo: 'Assinatura',
    campos: [['assinaturaCoordenadorClai', 'Assinatura da coordenação do CLAI']],
  },
]
const limitePeriodo = 20
export const controlePlanoClassName = 'clai-field mt-1'
export function PlanoAcaoForm({
  titulo = 'Dados do plano',
  dadosIniciais,
  vinculo,
  pendente,
  bloqueado,
  erro,
  recuperar,
  salvar,
}) {
  const [errosLocais, setErrosLocais] = useState({})
  const [camposCorrigidos, setCamposCorrigidos] = useState([])
  const errosApi = erro instanceof ApiError ? erro.campos : undefined
  return (
    <CardSecao titulo={titulo}>
      <form
        noValidate
        className="space-y-6"
        onSubmit={(event) => {
          event.preventDefault()
          if (pendente || bloqueado) return
          const formulario = new FormData(event.currentTarget)
          const dados = {}
          const erros = {}
          for (const { campos } of secoes) {
            for (const [campo] of campos) {
              const valor = String(formulario.get(campo) ?? '').trim()
              if (campo === 'assinaturaCoordenadorClai') {
                dados[campo] = valor || null
                continue
              }
              dados[campo] = valor
              if (!valor) erros[campo] = 'Preencha este campo.'
              if (campo === 'periodoLetivo' && valor.length > limitePeriodo) {
                erros[campo] = `Informe até ${limitePeriodo} caracteres.`
              }
            }
          }
          setErrosLocais(erros)
          const primeiroErro = Object.keys(erros)[0]
          if (primeiroErro) {
            const controle = event.currentTarget.elements.namedItem(primeiroErro)
            if (controle instanceof HTMLElement) {
              // Uma seção recolhida impede o foco: abre antes de focar.
              const secao = controle.closest('details')
              if (secao) secao.open = true
              controle.focus()
            }
            return
          }
          setCamposCorrigidos([])
          salvar(dados)
        }}
      >
        <fieldset disabled={pendente} className="space-y-6">
          {vinculo}
          {secoes.map(({ titulo, campos }) => (
            <FormSection
              key={titulo}
              title={titulo}
              contentClassName="grid gap-4 md:grid-cols-2"
            >
              {campos.map(([campo, label]) => {
                const mensagem =
                  errosLocais[campo] ??
                  (camposCorrigidos.includes(campo)
                    ? undefined
                    : (errosApi?.[campo] ?? errosApi?.[`dados.${campo}`]))
                const obrigatorio = campo !== 'assinaturaCoordenadorClai'
                const props = {
                  id: campo,
                  name: campo,
                  defaultValue: dadosIniciais?.[campo] ?? '',
                  required: obrigatorio,
                  'aria-invalid': Boolean(mensagem),
                  'aria-describedby': mensagem ? `${campo}-erro` : undefined,
                  className: controlePlanoClassName,
                  onChange: () => {
                    setErrosLocais((anteriores) => {
                      const proximos = { ...anteriores }
                      delete proximos[campo]
                      return proximos
                    })
                    setCamposCorrigidos((anteriores) =>
                      anteriores.includes(campo) ? anteriores : [...anteriores, campo],
                    )
                  },
                }
                return (
                  <div
                    key={campo}
                    className={campo === 'periodoLetivo' || !obrigatorio ? '' : 'md:col-span-2'}
                  >
                    <label htmlFor={campo} className="clai-label">
                      {label}
                      {obrigatorio ? ' *' : ' (opcional)'}
                    </label>
                    {campo === 'periodoLetivo' || !obrigatorio ? (
                      <input
                        {...props}
                        maxLength={campo === 'periodoLetivo' ? limitePeriodo : undefined}
                      />
                    ) : (
                      <textarea {...props} rows={3} />
                    )}
                    {mensagem && (
                      <p id={`${campo}-erro`} className="mt-1 text-xs text-error-text">
                        {mensagem}
                      </p>
                    )}
                  </div>
                )
              })}
            </FormSection>
          ))}
        </fieldset>
        {Object.keys(errosLocais).length > 0 && (
          <StateMessage kind="error" message="Confira os campos destacados antes de salvar." />
        )}
        {erro && <StateMessage kind="error" message={erro.message} />}
        {erro && recuperar}
        <div className="flex flex-wrap gap-3">
          <Button type="submit" variant="clai" disabled={pendente || bloqueado}>
            {pendente ? 'Salvando…' : 'Salvar plano'}
          </Button>
          <Button variant="clai-outline" asChild>
            <Link to="/planos-acao">Voltar aos planos</Link>
          </Button>
        </div>
      </form>
    </CardSecao>
  )
}
