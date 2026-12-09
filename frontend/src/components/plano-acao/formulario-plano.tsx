import { useMutation } from '@tanstack/react-query'
import { useState, type FormEvent, type ReactNode } from 'react'
import { Card } from '@/components/card'
import { CampoFormulario } from '@/components/estudo-caso/campo-formulario'
import { StateMessage } from '@/components/state-message'
import { botaoPrimario, tituloSecao } from '@/styles/clai'
import type { DadosPlano } from '@/types/planos-acao'
import { ApiError } from '@/utils/api-client'
import { dadosDoPlano, lerSimNao, montarFormulario, SECOES, validarPlano } from '@/utils/campos-plano-acao'

interface Props {
  inicial?: DadosPlano
  rotulo: string
  aoSalvar: (dados: DadosPlano) => Promise<void>
  vinculo?: (erros: Record<string, string>, limparErro: (chave: string) => void) => ReactNode
  validarVinculo?: () => Record<string, string>
  desabilitado?: boolean
}

export function FormularioPlano({ inicial, rotulo, aoSalvar, vinculo, validarVinculo, desabilitado }: Props) {
  const [form, setForm] = useState(() => montarFormulario(inicial))
  const [erros, setErros] = useState<Record<string, string>>({})
  const salvar = useMutation({
    mutationFn: aoSalvar,
    retry: false,
    onError: (erro) => setErros(erro instanceof ApiError ? erro.campos ?? {} : {}),
  })

  function limparErro(chave: string) {
    setErros((atual) => ({ ...atual, [chave]: '' }))
  }

  function alterar(chave: keyof DadosPlano, valor: string) {
    setForm((atual) => ({ ...atual, [chave]: valor }))
    limparErro(chave)
  }

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (salvar.isPending || desabilitado) return
    const encontrados = { ...validarVinculo?.(), ...validarPlano(form) }
    setErros(encontrados)
    const primeiro = Object.keys(encontrados)[0]
    if (primeiro) {
      const campo = evento.currentTarget.elements.namedItem(primeiro)
      if (campo instanceof HTMLElement) campo.focus()
      return
    }
    salvar.mutate(dadosDoPlano(form))
  }

  return (
    <form onSubmit={enviar} noValidate className="space-y-4">
      <fieldset disabled={salvar.isPending} className="space-y-4">
        {SECOES.map((secao, indice) => (
          <Card key={secao.titulo} variant="admin" className="p-4">
            <h2 className={tituloSecao}>{secao.titulo}</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {indice === 0 && vinculo?.(erros, limparErro)}
              {secao.campos.map((campo) => {
                const erro = erros[campo.chave]
                if (!campo.simNao) {
                  return (
                    <CampoFormulario key={campo.chave} campo={campo} valor={form[campo.chave]}
                      erro={erro} profissionais={[]} onChange={(valor) => alterar(campo.chave, valor)}
                      registrar={() => {}} />
                  )
                }
                const { escolha, complemento } = lerSimNao(form[campo.chave])
                const erroEscolha = escolha !== 'Sim' ? erro : undefined
                return (
                  <div key={campo.chave} className="min-w-0 space-y-2">
                    <label htmlFor={campo.chave} className="block text-xs font-medium">
                      {campo.label} <span aria-hidden="true">*</span>
                    </label>
                    <select id={campo.chave} value={escolha} required className="clai-field"
                      aria-invalid={Boolean(erroEscolha)}
                      aria-describedby={erro ? `${campo.chave}${escolha === 'Sim' ? '-quais' : ''}-erro` : undefined}
                      onChange={(e) => alterar(campo.chave, e.target.value === 'Sim' ? 'Sim: ' : e.target.value)}>
                      <option value="">Selecione</option>
                      <option value="Não">Não</option>
                      <option value="Sim">Sim</option>
                    </select>
                    {erroEscolha && <small id={`${campo.chave}-erro`} role="alert" className="mt-1 block text-xs text-red-700">{erroEscolha}</small>}
                    {escolha === 'Sim' && (
                      <CampoFormulario campo={{ ...campo, chave: `${campo.chave}-quais`, label: 'Quais?' }}
                        valor={complemento} erro={erro} profissionais={[]}
                        onChange={(valor) => alterar(campo.chave, `Sim: ${valor}`)} registrar={() => {}} />
                    )}
                  </div>
                )
              })}
            </div>
          </Card>
        ))}
      </fieldset>
      {salvar.isError && <StateMessage kind="error" compact message={salvar.error.message} />}
      {!salvar.isError && Object.values(erros).some(Boolean) && (
        <StateMessage kind="error" compact message="Confira os campos indicados." />
      )}
      {salvar.isSuccess && <p role="status" className="text-sm text-admin-texto-suave">Plano de ação salvo.</p>}
      <button type="submit" disabled={salvar.isPending || desabilitado} className={botaoPrimario}>
        {salvar.isPending ? 'Salvando…' : rotulo}
      </button>
    </form>
  )
}
