import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { Card } from '@/components/card'
import { StateMessage } from '@/components/state-message'
import { botaoPrimario, botaoSecundario, tituloSecao, campoAdmin } from '@/styles/admin'
import type { SituacaoEstudo as Situacao } from '@/types/estudos'
import { dataBr } from '@/utils/campos-estudo-caso'
import { arquivarEstudo, desarquivarEstudo, obterSituacao, trancarEstudo } from '@/utils/estudos-caso'

function resumo(s: Situacao): string {
  const estados = [s.arquivado && 'Arquivado', s.trancado && 'Trancado', s.dataFechamento && 'Finalizado'].filter(Boolean)
  return estados.join(' / ') || 'Em andamento'
}

function bloqueioTrancar(s: Situacao): string {
  if (s.arquivado) return 'Estudo arquivado não pode ser trancado.'
  if (s.trancado) return 'Este estudo já está trancado.'
  if (s.dataFechamento) return 'Estudo finalizado não pode ser trancado.'
  return ''
}

interface FormJustificativaProps {
  id: string
  label: string
  botao: string
  onEnviar: (texto: string) => Promise<unknown>
}

function FormJustificativa({ id, label, botao, onEnviar }: FormJustificativaProps) {
  const [texto, setTexto] = useState('')
  const [erro, setErro] = useState('')

  async function enviar(e: FormEvent) {
    e.preventDefault()
    if (!texto.trim()) return setErro('Preencha este campo.')
    setErro('')
    try {
      await onEnviar(texto)
      setTexto('')
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : 'Não foi possível concluir a operação.')
    }
  }

  return (
    <form onSubmit={(e) => void enviar(e)} noValidate className="space-y-2">
      <label htmlFor={id} className="block text-xs font-medium">{label}</label>
      <textarea
        id={id}
        rows={3}
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        aria-required="true"
        aria-invalid={Boolean(erro)}
        aria-describedby={erro ? `${id}-erro` : undefined}
        className={campoAdmin}
      />
      {erro && <small id={`${id}-erro`} role="alert" className="block text-xs text-red-700">{erro}</small>}
      <button type="submit" className={botaoSecundario}>{botao}</button>
    </form>
  )
}

export function SituacaoEstudo({ idEstudoCaso }: { idEstudoCaso: number }) {
  const qc = useQueryClient()
  const chave = ['estudo-caso', idEstudoCaso, 'situacao']
  const consulta = useQuery({ queryKey: chave, queryFn: () => obterSituacao(idEstudoCaso) })
  const mudou = () =>
    Promise.all([
      qc.invalidateQueries({ queryKey: ['estudo-caso', idEstudoCaso] }),
      qc.invalidateQueries({ queryKey: ['estudos-caso'] }),
    ])
  const arquivar = useMutation({ mutationFn: (motivo: string) => arquivarEstudo(idEstudoCaso, motivo), onSuccess: mudou })
  const desarquivar = useMutation({ mutationFn: () => desarquivarEstudo(idEstudoCaso), onSuccess: mudou })
  const trancar = useMutation({ mutationFn: (justificativa: string) => trancarEstudo(idEstudoCaso, justificativa), onSuccess: mudou })

  if (consulta.isPending) return <StateMessage kind="loading" />
  if (consulta.isError) return <StateMessage kind="error" message={consulta.error.message} />
  const s = consulta.data
  const impedeTrancar = bloqueioTrancar(s)

  return (
    <Card variant="admin" className="space-y-4 p-4" aria-labelledby="situacao-titulo">
      <h2 id="situacao-titulo" className={tituloSecao}>Arquivamento e trancamento</h2>
      <p className="text-xs">
        Situação: <strong>{resumo(s)}</strong>
        {s.arquivado && ` — arquivado em ${dataBr(s.dataArquivamento)}: ${s.motivoArquivamento ?? ''}`}
        {s.trancado && ` — trancado em ${dataBr(s.dataTrancamento)}: ${s.justificativaTrancamento ?? ''}`}
      </p>

      {s.arquivado ? (
        <button type="button" disabled={desarquivar.isPending} onClick={() => desarquivar.mutate()} className={botaoPrimario}>
          Desarquivar estudo
        </button>
      ) : (
        <FormJustificativa id="motivo-arquivamento" label="Motivo do arquivamento" botao="Arquivar estudo" onEnviar={(t) => arquivar.mutateAsync(t)} />
      )}

      {impedeTrancar ? (
        <p className="text-xs text-admin-texto-suave">{impedeTrancar}</p>
      ) : (
        <FormJustificativa id="justificativa-trancamento" label="Justificativa do trancamento" botao="Trancar estudo" onEnviar={(t) => trancar.mutateAsync(t)} />
      )}
      {desarquivar.isError && <StateMessage kind="error" compact message={desarquivar.error.message} />}
      <p className="text-xs text-admin-texto-suave">O trancamento preserva os dados e impede a edição. Estudos arquivados ou finalizados não podem ser trancados.</p>
    </Card>
  )
}
