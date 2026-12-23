import { FormSection } from '@/shared/components/form-section'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ApiError } from '@/shared/api/api-error'
import { Card } from '@/shared/components/card'
import { StateMessage } from '@/shared/components/state-message'
import { Button } from '@/shared/components/ui/button'
import type { DadosPlanoAcao } from '../types'

const secoes = [
  {
    titulo: 'Período',
    colunas: '',
    campos: [['periodoLetivo', 'Período letivo']],
  },
  {
    titulo: 'Saúde e apoio',
    colunas: 'col-span-full',
    campos: [
      ['comorbidadeRelevanteFlagQuais', 'Comorbidades relevantes'],
      ['medicacaoContinuaFlagQuais', 'Medicação contínua'],
      ['frequentaServicosApoioFlagQuais', 'Serviços de apoio frequentados'],
      ['apresentouDocsComprobatoriosFlagQuais', 'Documentos comprobatórios apresentados'],
    ],
  },
  {
    titulo: 'Acompanhamento',
    colunas: 'col-span-full',
    campos: [
      ['identificacaoNecessidadesConsideracoes', 'Necessidades e considerações'],
      ['relatoAvancosDificuldadesPotencialidades', 'Avanços, dificuldades e potencialidades'],
      ['principaisDemandasCaso', 'Principais demandas do caso'],
      ['propostasIniciaisIntervencao', 'Propostas iniciais de intervenção'],
    ],
  },
  {
    titulo: 'Assinatura',
    colunas: 'col-span-full',
    campos: [['assinaturaCoordenadorClai', 'Assinatura da coordenação do CLAI']],
  },
] as const

const limitePeriodo = 20

export const controlePlanoClassName =
  'min-h-11 min-w-0 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 disabled:bg-slate-50'

interface Props {
  dadosIniciais?: DadosPlanoAcao
  vinculo: ReactNode
  pendente: boolean
  bloqueado?: boolean
  erro: Error | null
  recuperar?: ReactNode
  salvar: (dados: DadosPlanoAcao) => void
}

export function PlanoAcaoForm({
  dadosIniciais, vinculo, pendente, bloqueado, erro, recuperar, salvar,
}: Props) {
  const [errosLocais, setErrosLocais] = useState<Record<string, string>>({})
  const [camposCorrigidos, setCamposCorrigidos] = useState<string[]>([])
  const errosApi = erro instanceof ApiError ? erro.campos : undefined

  return (
    <Card className="@container p-3">
      <form
        noValidate
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault()
          if (pendente || bloqueado) return

          const formulario = new FormData(event.currentTarget)
          const dados = {} as DadosPlanoAcao
          const erros: Record<string, string> = {}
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
            if (controle instanceof HTMLElement) controle.focus()
            return
          }

          setCamposCorrigidos([])
          salvar(dados)
        }}
      >
        <fieldset disabled={pendente} className="grid min-w-0 gap-4 @4xl:grid-cols-[2fr_1fr]">
          {vinculo}
          {secoes.map((secao) => (
            <FormSection
              key={secao.titulo}
              title={secao.titulo}
              className={secao.colunas}
              contentClassName="grid gap-3 @2xl:grid-cols-2"
            >
              {secao.campos.map(([campo, label]) => {
                const mensagem = errosLocais[campo] ?? (
                  camposCorrigidos.includes(campo)
                    ? undefined
                    : errosApi?.[campo] ?? errosApi?.[`dados.${campo}`]
                )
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
                  <div key={campo} className="min-w-0 space-y-1 only-of-type:col-span-full">
                    <label htmlFor={campo} className="block text-sm font-medium">
                      {label}{obrigatorio ? ' *' : ' (opcional)'}
                    </label>
                    {campo === 'periodoLetivo' || !obrigatorio ? (
                      <input {...props} maxLength={campo === 'periodoLetivo' ? limitePeriodo : undefined} />
                    ) : (
                      <textarea {...props} rows={2} />
                    )}
                    {mensagem && <p id={`${campo}-erro`} className="text-sm text-red-700">{mensagem}</p>}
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
        <div className="flex flex-wrap gap-3 border-t border-clai-divider pt-4">
          <Button type="submit" disabled={pendente || bloqueado}>
            {pendente ? 'Salvando…' : 'Salvar plano'}
          </Button>
          <Button variant="outline" asChild><Link to="/planos-acao">Voltar aos planos</Link></Button>
        </div>
      </form>
    </Card>
  )
}
