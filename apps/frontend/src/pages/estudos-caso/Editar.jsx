import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CardEstudo } from '@/components/estudos-caso/CardEstudo'
import { CamposEstudoCaso } from '@/components/estudos-caso/CamposEstudoCaso'
import { PaginaEstudoCaso } from '@/components/estudos-caso/PaginaEstudoCaso'
import { Button } from '@/components/ui/button'
import { useEstudoCasoId } from '@/hooks/useEstudoCasoId'
import { useFormulario } from '@/hooks/useFormulario'
import {
  SECOES_ESTUDO_CASO,
  alteracoesDoEstudo,
  validarEstudoCaso,
  valoresDoEstudo,
} from '@/lib/camposEstudoCaso'
import { avaliarFalha, mensagemDeErro } from '@/lib/erros'
import { notificar } from '@/lib/notificar'
import { estudosCasoApi } from '@/services/estudosCasoService'

// Depois destes erros o estudo pode ter mudado: é preciso recarregar antes de reenviar.
const recarregarSe = (status) => status === 404 || status === 409 || status >= 500

/** Formulário de edição. Remonta (key) a cada carga do estudo, então sempre parte dos dados salvos. */
function FormularioEdicao({ estudo, profissionais, ultimaCarga, onAviso, onRecarregar }) {
  const queryClient = useQueryClient()
  const form = useFormulario(valoresDoEstudo(estudo))
  const [recargaApos, setRecargaApos] = useState(null)
  const precisaRecarregar = recargaApos === ultimaCarga

  const salvar = useMutation({
    mutationFn: (payload) => estudosCasoApi.atualizar(estudo.idEstudoCaso, payload),
    onSuccess: (atualizado) => {
      queryClient.setQueryData(['estudos-caso', atualizado.idEstudoCaso], atualizado)
      void queryClient.invalidateQueries({ queryKey: ['estudos-caso', 'lista'] })
      onAviso('')
      notificar.sucesso('Estudo de caso atualizado com sucesso.')
    },
    onError: (erro) => {
      if (erro?.campos) form.setErros(erro.campos)
      const { texto, recarregar } = avaliarFalha(erro, {
        padrao: 'Não foi possível salvar as alterações.',
        confirmar:
          'Não foi possível confirmar a atualização. Os dados foram mantidos na tela. Carregue o estudo novamente para conferir o que foi salvo antes de reenviar.',
        recarregarSe,
      })
      if (recarregar) {
        setRecargaApos(ultimaCarga)
        onAviso(texto)
      } else {
        onAviso('')
        notificar.erro(texto)
      }
    },
  })

  const desabilitado = salvar.isPending || precisaRecarregar || !estudo.editavel

  function enviar(evento) {
    evento.preventDefault()
    if (desabilitado) return
    const erros = validarEstudoCaso(form.valores)
    form.setErros(erros)
    if (Object.keys(erros).length > 0) {
      onAviso('Corrija os campos destacados antes de salvar.')
      return
    }
    const alteracoes = alteracoesDoEstudo(form.valores, estudo)
    if (!Object.keys(alteracoes.campos).length && !Object.keys(alteracoes.profissionais).length) {
      onAviso('Não há alterações para salvar.')
      return
    }
    salvar.mutate(alteracoes)
  }

  return (
    <form onSubmit={enviar} className="space-y-5" noValidate>
      <p className="text-xs text-clai-text">Campos com * são obrigatórios.</p>
      <CamposEstudoCaso
        secoes={SECOES_ESTUDO_CASO}
        valores={form.valores}
        erros={form.erros}
        onChange={form.alterar}
        profissionais={profissionais}
        desabilitado={desabilitado}
      />
      {estudo.editavel ? (
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" variant="clai" disabled={desabilitado}>
            {salvar.isPending ? 'Salvando…' : 'Salvar alterações'}
          </Button>
          {precisaRecarregar ? (
            <Button type="button" variant="clai-outline" onClick={onRecarregar}>
              Recarregar estudo
            </Button>
          ) : null}
        </div>
      ) : null}
    </form>
  )
}

export function EstudosCasoEditPage() {
  const id = useEstudoCasoId()
  const estudo = useQuery({
    queryKey: ['estudos-caso', id],
    queryFn: () => estudosCasoApi.obterPorId(id),
    enabled: id != null,
  })
  const profissionais = useQuery({
    queryKey: ['profissionais'],
    queryFn: () => estudosCasoApi.listarProfissionais(),
    enabled: id != null,
  })
  // Aviso de uma ação (salvar etc.) vale só para o estudo em que foi feita.
  const [aviso, setAviso] = useState({ id: null, texto: '' })

  const dados = estudo.data
  const base =
    id == null
      ? 'Selecione um estudo na lista ou informe seu número para carregar os dados.'
      : estudo.isPending
        ? 'Carregando estudo…'
        : estudo.isError
          ? mensagemDeErro(estudo.error, 'Verifique a conexão e tente carregar novamente.')
          : dados.editavel
            ? 'Dados carregados. Altere os campos necessários e salve.'
            : (dados.motivoBloqueio ?? 'Edição bloqueada para este estudo.')

  function recarregar() {
    setAviso({ id, texto: '' })
    void estudo.refetch()
  }

  return (
    <PaginaEstudoCaso
      titulo="Estudos de caso"
      acoes={
        <Link to="/estudos-caso/novo" className="clai-btn-primary">
          Abrir estudo de caso
        </Link>
      }
      modo="edicao"
      idAtual={id}
      rota={(numero) => `/estudos-caso/${numero}`}
      tituloCard="Editar estudo de caso"
      rotuloCarregar="Carregar estudo"
      ocupado={estudo.isFetching && !dados}
      mensagem={(aviso.id === id && aviso.texto) || base}
    >
      {dados ? (
        <CardEstudo
          id={dados.idEstudoCaso}
          nome={dados.nomeEstudante}
          matricula={dados.matriculaEstudante}
          situacao={
            dados.editavel ? 'Em andamento — disponível para edição.' : dados.motivoBloqueio
          }
          links={[
            {
              para: `/estudos-caso/${dados.idEstudoCaso}/documentos`,
              rotulo: 'Laudos e documentos',
            },
            {
              para: `/estudos-caso/${dados.idEstudoCaso}/situacao`,
              rotulo: 'Arquivamento e trancamento',
            },
          ]}
        >
          <FormularioEdicao
            key={`${dados.idEstudoCaso}:${estudo.dataUpdatedAt}`}
            estudo={dados}
            profissionais={profissionais.data ?? []}
            ultimaCarga={estudo.dataUpdatedAt}
            onAviso={(texto) => setAviso({ id, texto })}
            onRecarregar={recarregar}
          />
        </CardEstudo>
      ) : null}
    </PaginaEstudoCaso>
  )
}
