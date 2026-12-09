import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useRef, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Card } from '@/components/card'
import { CampoFormulario } from '@/components/estudo-caso/campo-formulario'
import { StateMessage } from '@/components/state-message'
import { botaoPrimario, botaoSecundario, linkVoltar, tituloSecao, campoAdmin } from '@/styles/admin'
import type { EstudoAberto, NovoEstudo } from '@/types/estudos'
import { CAMPOS_ABERTURA, CAMPOS_SIM_NAO, validarSimComDescricao } from '@/utils/campos-estudo-caso'
import { listarResumosEstudantes } from '@/utils/estudantes'
import { criarEstudo, listarProfissionais } from '@/utils/estudos-caso'

type Form = Record<string, string>
type Erros = Record<string, string>
type Elemento = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement

const vazio: Form = Object.fromEntries(['matriculaEstudante', ...CAMPOS_ABERTURA.map((c) => c.chave)].map((chave) => [chave, '']))

function validar(form: Form): Erros {
  const erros: Erros = {}
  if (!form.matriculaEstudante) erros.matriculaEstudante = 'Selecione um estudante.'
  for (const campo of CAMPOS_ABERTURA) {
    const exigido = campo.soSeOrigemOutro ? form.origemEncaminhamento === 'Outro' : campo.obrigatorio
    if (exigido && !form[campo.chave].trim()) erros[campo.chave] = 'Preencha este campo.'
  }
  for (const chave of CAMPOS_SIM_NAO) {
    if (form[chave].trim() && !validarSimComDescricao(form[chave])) erros[chave] = 'Se informar Sim, descreva quais.'
  }
  return erros
}

function paraPayload(form: Form): NovoEstudo {
  const opcional = (chave: string) => form[chave].trim() || null
  return {
    matriculaEstudante: form.matriculaEstudante,
    idProfissionalResponsavel: Number(form.idProfissionalResponsavel),
    periodoLetivo: form.periodoLetivo.trim(),
    datasAtendimentoAnamnese: form.datasAtendimentoAnamnese.trim(),
    origemEncaminhamento: form.origemEncaminhamento,
    origemEncaminhamentoOutro: form.origemEncaminhamento === 'Outro' ? opcional('origemEncaminhamentoOutro') : null,
    motivoPrincipal: form.motivoPrincipal.trim(),
    demandaEstudante: opcional('demandaEstudante'),
    demandaFamiliaResponsavel: opcional('demandaFamiliaResponsavel'),
    demandaEquipeEscolar: opcional('demandaEquipeEscolar'),
    deficienciaNecessidadeInformada: form.deficienciaNecessidadeInformada.trim(),
    docsComprobatoriosFlagQuais: form.docsComprobatoriosFlagQuais.trim(),
    condicaoAssociadaFlagQuais: form.condicaoAssociadaFlagQuais.trim(),
    medicacaoContinuaFlagQuais: form.medicacaoContinuaFlagQuais.trim(),
  }
}

function Sucesso({ estudo }: { estudo: EstudoAberto }) {
  return (
    <div className="space-y-4" role="status">
      <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
        <p className="font-semibold">Estudo de caso #{estudo.idEstudoCaso} criado para a matrícula {estudo.matriculaEstudante}.</p>
        <p className="mt-1">Período letivo: {estudo.periodoLetivo} — Responsável: {estudo.profissionalResponsavel}</p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Link to={`/estudos-caso/${estudo.idEstudoCaso}`} className={botaoPrimario}>Completar estudo de caso</Link>
        <Link to={`/estudantes/${encodeURIComponent(estudo.matriculaEstudante)}`} className={botaoSecundario}>Ver o estudante</Link>
      </div>
    </div>
  )
}

export function EstudoCasoNovo() {
  const [params] = useSearchParams()
  const qc = useQueryClient()
  const [form, setForm] = useState<Form>({ ...vazio, matriculaEstudante: params.get('matricula') ?? '' })
  const [erros, setErros] = useState<Erros>({})
  const elementos = useRef<Record<string, Elemento | null>>({})
  const estudantes = useQuery({ queryKey: ['estudantes', ''], queryFn: () => listarResumosEstudantes() })
  const profissionais = useQuery({ queryKey: ['profissionais'], queryFn: listarProfissionais })
  const criar = useMutation({
    mutationFn: criarEstudo,
    onSuccess: () => void qc.invalidateQueries({ queryKey: ['estudos-caso'] }),
  })

  function alterar(chave: string, valor: string) {
    setForm((f) => ({ ...f, [chave]: valor }))
    setErros((e) => ({ ...e, [chave]: '' }))
  }

  function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const encontrados = validar(form)
    setErros(encontrados)
    const primeiro = Object.keys(encontrados)[0]
    if (primeiro) return void elementos.current[primeiro]?.focus()
    criar.mutate(paraPayload(form))
  }

  const carregando = estudantes.isPending || profissionais.isPending
  const falha = estudantes.error ?? profissionais.error
  const lista = estudantes.data ?? []
  // Ignora uma matrícula da URL que não esteja na lista.
  const matriculaValida = lista.some((s) => s.matricula === form.matriculaEstudante) ? form.matriculaEstudante : ''

  return (
    <div className="space-y-4">
      <div>
        <Link to="/estudos-caso" className={linkVoltar}>← Voltar aos estudos de caso</Link>
        <h1 className="text-2xl font-bold text-admin-texto">Abrir estudo de caso</h1>
        <p className="text-xs text-admin-texto-suave">Selecione um estudante e um profissional já cadastrados. Campos com * são obrigatórios.</p>
      </div>

      <Card variant="admin" className="p-4">
        {carregando ? (
          <StateMessage kind="loading" />
        ) : falha ? (
          <StateMessage kind="error" message={falha.message} />
        ) : criar.isSuccess ? (
          <Sucesso estudo={criar.data} />
        ) : (
          <form onSubmit={enviar} noValidate className="grid gap-4 sm:grid-cols-2">
            <h2 className={`${tituloSecao} sm:col-span-2`}>Identificação do atendimento</h2>
            <div className="min-w-0 sm:col-span-2">
              <label htmlFor="matriculaEstudante" className="block text-xs font-medium">Estudante <span aria-hidden="true">*</span></label>
              <select
                id="matriculaEstudante"
                ref={(el) => { elementos.current.matriculaEstudante = el }}
                required
                aria-required="true"
                aria-invalid={Boolean(erros.matriculaEstudante)}
                aria-describedby={erros.matriculaEstudante ? 'matriculaEstudante-erro' : undefined}
                value={matriculaValida}
                onChange={(e) => alterar('matriculaEstudante', e.target.value)}
                className={`${campoAdmin} mt-1`}
              >
                <option value="">Selecione um estudante</option>
                {lista.map((s) => <option key={s.matricula} value={s.matricula}>{s.nomeEstudante} ({s.matricula})</option>)}
              </select>
              {erros.matriculaEstudante && <small id="matriculaEstudante-erro" role="alert" className="mt-1 block text-xs text-red-700">{erros.matriculaEstudante}</small>}
            </div>

            {CAMPOS_ABERTURA.filter((c) => !c.soSeOrigemOutro || form.origemEncaminhamento === 'Outro').map((campo) => (
              <CampoFormulario
                key={campo.chave}
                campo={campo}
                valor={form[campo.chave]}
                erro={erros[campo.chave]}
                profissionais={profissionais.data ?? []}
                onChange={(valor) => alterar(campo.chave, valor)}
                registrar={(el) => { elementos.current[campo.chave] = el }}
              />
            ))}

            {criar.isError && (
              <div className="sm:col-span-2">
                <StateMessage kind="error" compact message={criar.error.message} />
              </div>
            )}
            <div className="sm:col-span-2">
              <button type="submit" disabled={criar.isPending} className={botaoPrimario}>
                {criar.isPending ? 'Abrindo…' : 'Abrir estudo de caso'}
              </button>
            </div>
          </form>
        )}
      </Card>
    </div>
  )
}
