import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Campo } from '@/components/shared/Campo'
import { CardSecao } from '@/components/shared/CardSecao'
import { PaginaEstudoCaso } from '@/components/estudos-caso/PaginaEstudoCaso'
import { Button } from '@/components/ui/button'
import { useEstudoCasoId } from '@/hooks/useEstudoCasoId'
import { useFormulario } from '@/hooks/useFormulario'
import { avaliarFalha, mensagemDeErro } from '@/lib/erros'
import { notificar } from '@/lib/notificar'
import { estudosCasoApi } from '@/services/estudosCasoService'

function formatarSituacao(atual) {
  const estados = []
  if (atual.arquivado) estados.push('Arquivado')
  if (atual.trancado) estados.push('Trancado')
  if (atual.dataFechamento) estados.push('Finalizado')
  return estados.join(' / ') || 'Em andamento'
}

const data = (valor) => valor?.replace('T', ' ') ?? 'Não informado'

function Dado({ rotulo, children }) {
  return (
    <div>
      <dt className="text-xs font-medium text-clai-text">{rotulo}</dt>
      <dd className="mt-1 text-sm wrap-anywhere text-clai-ink">{children}</dd>
    </div>
  )
}

/** Card "texto obrigatório + botão" usado para arquivar e para trancar. */
function AcaoComTexto({
  titulo,
  descricao,
  legenda,
  id,
  rotulo,
  form,
  botao,
  desabilitado,
  bloqueio,
  onEnviar,
  extra,
}) {
  return (
    <CardSecao titulo={titulo} descricao={descricao} className="space-y-4">
      <form onSubmit={onEnviar} noValidate>
        <fieldset disabled={desabilitado} className="space-y-3">
          <legend className="sr-only">{legenda}</legend>
          <Campo
            tipo="textarea"
            rows={4}
            id={id}
            label={`${rotulo} *`}
            required
            value={form.valores[id]}
            erro={form.erros[id]}
            onChange={(evento) => form.alterar(id, evento.target.value)}
          />
          <Button type="submit" variant="clai" disabled={desabilitado}>
            {botao}
          </Button>
        </fieldset>
      </form>
      {bloqueio ? <p className="text-xs font-medium text-amber-700">{bloqueio}</p> : null}
      {extra}
    </CardSecao>
  )
}

/** Mutação de situação (arquivar, desarquivar ou trancar): atualiza o cache e avisa o resultado. */
function useAcaoSituacao({
  situacao,
  ultimaCarga,
  onAviso,
  onRecarga,
  andamento,
  sucesso,
  erroPadrao,
  chamada,
}) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: chamada,
    onMutate: () => onAviso(`${andamento}…`),
    onSuccess: (atualizada) => {
      queryClient.setQueryData(['estudos-caso', situacao.idEstudoCaso, 'situacao'], atualizada)
      void queryClient.invalidateQueries({ queryKey: ['estudos-caso', 'lista'] })
      void queryClient.invalidateQueries({
        queryKey: ['estudos-caso', situacao.idEstudoCaso],
        exact: true,
      })
      onAviso('')
      notificar.sucesso(sucesso)
    },
    onError: (erro) => {
      const { texto, recarregar } = avaliarFalha(erro, {
        padrao: erroPadrao,
        confirmar:
          'Não foi possível confirmar a operação. Carregue a situação novamente para verificar o resultado antes de reenviar. O texto foi mantido na tela.',
      })
      if (recarregar) {
        onRecarga(ultimaCarga)
        onAviso(texto)
      } else {
        onAviso('')
        notificar.erro(texto)
      }
    },
  })
}

/** Painel com a situação carregada. Remonta (key) a cada carga, então os textos recomeçam vazios. */
function PainelSituacao({ situacao, ultimaCarga, onAviso }) {
  const form = useFormulario({ motivo: '', justificativa: '' })
  const [recargaApos, setRecargaApos] = useState(null)
  const exigeRecarga = recargaApos === ultimaCarga

  const comum = { situacao, ultimaCarga, onAviso, onRecarga: setRecargaApos }
  const arquivar = useAcaoSituacao({
    ...comum,
    andamento: 'Arquivando estudo',
    sucesso: 'Estudo arquivado. Motivo e data registrados.',
    erroPadrao: 'Não foi possível arquivar o estudo.',
    chamada: (motivo) => estudosCasoApi.arquivar(situacao.idEstudoCaso, motivo),
  })
  const desarquivar = useAcaoSituacao({
    ...comum,
    andamento: 'Desarquivando estudo',
    sucesso: 'Estudo desarquivado. Marcação, data e motivo removidos.',
    erroPadrao: 'Não foi possível desarquivar o estudo.',
    chamada: () => estudosCasoApi.desarquivar(situacao.idEstudoCaso),
  })
  const trancar = useAcaoSituacao({
    ...comum,
    andamento: 'Trancando estudo',
    sucesso: 'Estudo trancado. Justificativa e data registradas.',
    erroPadrao: 'Não foi possível trancar o estudo.',
    chamada: (justificativa) => estudosCasoApi.trancar(situacao.idEstudoCaso, justificativa),
  })

  const ocupado = arquivar.isPending || desarquivar.isPending || trancar.isPending
  const bloqueadoEdicao =
    situacao.arquivado || situacao.trancado || Boolean(situacao.dataFechamento)
  const orientacaoEdicao = situacao.arquivado
    ? 'Desarquive para remover o bloqueio de arquivamento. Outros bloqueios, como trancamento ou fechamento, permanecem.'
    : situacao.trancado || situacao.dataFechamento
      ? 'A edição permanece bloqueada pelo trancamento ou fechamento.'
      : 'Abra Atualizar estudo de caso, altere os campos e clique em Salvar alterações.'
  const bloqueioArquivar = situacao.arquivado ? 'Este estudo já está arquivado.' : ''
  const bloqueioTrancar = situacao.arquivado
    ? 'Estudo arquivado não pode ser trancado.'
    : situacao.trancado
      ? 'Este estudo já está trancado.'
      : situacao.dataFechamento
        ? 'Estudo finalizado não pode ser trancado.'
        : ''

  function enviarTexto(campo, mensagem, mutacao) {
    return (evento) => {
      evento.preventDefault()
      if (ocupado || exigeRecarga) return
      const texto = form.valores[campo].trim()
      if (!texto) {
        form.setErros({ [campo]: mensagem })
        return
      }
      form.setErros({})
      mutacao.mutate(texto)
    }
  }

  return (
    <>
      <CardSecao
        titulo={`Estudo de caso ${situacao.idEstudoCaso}`}
        descricao={`Matrícula: ${situacao.matriculaEstudante ?? 'Não informado'}`}
        acao={
          <Link to={`/estudos-caso/${situacao.idEstudoCaso}`} className="clai-btn-secondary">
            {bloqueadoEdicao ? 'Visualizar estudo (edição bloqueada)' : 'Atualizar estudo de caso'}
          </Link>
        }
      >
        <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Dado rotulo="Situação">{formatarSituacao(situacao)}</Dado>
          <Dado rotulo="Data de fechamento">{situacao.dataFechamento ?? 'Não informado'}</Dado>
          <Dado rotulo="Data do arquivamento">{data(situacao.dataArquivamento)}</Dado>
          <Dado rotulo="Motivo do arquivamento">
            {situacao.motivoArquivamento ?? 'Não informado'}
          </Dado>
          <Dado rotulo="Data do trancamento">{data(situacao.dataTrancamento)}</Dado>
          <Dado rotulo="Justificativa do trancamento">
            {situacao.justificativaTrancamento ?? 'Não informado'}
          </Dado>
        </dl>
        <p className="mt-4 text-sm text-clai-text">{orientacaoEdicao}</p>
      </CardSecao>

      <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
        <AcaoComTexto
          titulo="Arquivar estudo de caso"
          descricao="O arquivamento preserva os dados e impede a edição do estudo."
          legenda="Motivo obrigatório"
          id="motivo"
          rotulo="Motivo do arquivamento"
          form={form}
          botao="Arquivar estudo"
          desabilitado={ocupado || exigeRecarga || situacao.arquivado}
          bloqueio={bloqueioArquivar}
          onEnviar={enviarTexto('motivo', 'Informe o motivo do arquivamento.', arquivar)}
          extra={
            <form
              className="border-t border-clai-card-border pt-4"
              onSubmit={(evento) => {
                evento.preventDefault()
                if (!ocupado && !exigeRecarga) desarquivar.mutate()
              }}
            >
              <p className="mb-3 text-sm text-clai-text">
                Desarquivar remove a marcação, a data e o motivo do arquivamento atual. Trancamento
                e fechamento são preservados.
              </p>
              <Button
                type="submit"
                variant="clai-outline"
                disabled={ocupado || exigeRecarga || !situacao.arquivado}
              >
                Desarquivar estudo
              </Button>
            </form>
          }
        />
        <AcaoComTexto
          titulo="Trancar estudo de caso"
          descricao="O trancamento preserva os dados e impede a edição. Estudos arquivados ou finalizados não podem ser trancados."
          legenda="Justificativa obrigatória"
          id="justificativa"
          rotulo="Justificativa do trancamento"
          form={form}
          botao="Trancar estudo"
          desabilitado={ocupado || exigeRecarga || Boolean(bloqueioTrancar)}
          bloqueio={bloqueioTrancar}
          onEnviar={enviarTexto(
            'justificativa',
            'Informe a justificativa do trancamento.',
            trancar,
          )}
        />
      </div>
    </>
  )
}

export function EstudoCasoSituacaoPage() {
  const id = useEstudoCasoId()
  const consulta = useQuery({
    queryKey: ['estudos-caso', id, 'situacao'],
    queryFn: () => estudosCasoApi.obterSituacao(id),
    enabled: id != null,
  })
  const [aviso, setAviso] = useState({ id: null, texto: '' })
  const situacao = consulta.data

  const base =
    id == null
      ? 'Selecione um estudo na lista ou informe seu número.'
      : consulta.isPending
        ? 'Carregando situação…'
        : consulta.isError
          ? mensagemDeErro(consulta.error, 'Verifique a conexão e carregue novamente.')
          : 'Situação carregada. Informe o motivo ou a justificativa para a ação desejada.'

  return (
    <PaginaEstudoCaso
      titulo="Arquivamento e trancamento"
      modo="situacao"
      idAtual={id}
      rota={(numero) => `/estudos-caso/${numero}/situacao`}
      tituloCard="Estudo selecionado"
      ajuda="Use a matrícula no filtro acima. O número do estudo é o identificador exibido na primeira coluna da lista."
      rotuloCarregar="Carregar situação"
      ocupado={consulta.isFetching && !situacao}
      mensagem={(aviso.id === id && aviso.texto) || base}
    >
      {situacao ? (
        <PainelSituacao
          key={`${situacao.idEstudoCaso}:${consulta.dataUpdatedAt}`}
          situacao={situacao}
          ultimaCarga={consulta.dataUpdatedAt}
          onAviso={(texto) => setAviso({ id, texto })}
        />
      ) : null}
    </PaginaEstudoCaso>
  )
}
