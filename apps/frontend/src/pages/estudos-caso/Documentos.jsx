import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useRef, useState } from 'react'
import { CardEstudo } from '@/components/estudos-caso/CardEstudo'
import { PaginaEstudoCaso } from '@/components/estudos-caso/PaginaEstudoCaso'
import { Campo } from '@/components/shared/Campo'
import { Button } from '@/components/ui/button'
import { useEstudoCasoId } from '@/hooks/useEstudoCasoId'
import { avaliarFalha, mensagemDeErro } from '@/lib/erros'
import { notificar } from '@/lib/notificar'
import { estudosCasoApi } from '@/services/estudosCasoService'

const TIPOS_INLINE = ['application/pdf', 'image/jpeg', 'image/png']
const MAX_ARQUIVOS = 10
const MAX_BYTES = 10 * 1024 * 1024

function baixarBlobUrl(url, nome) {
  const link = document.createElement('a')
  link.href = url
  link.download = nome
  document.body.append(link)
  try {
    link.click()
  } finally {
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
}

export function EstudoCasoDocumentosPage() {
  const id = useEstudoCasoId()
  const queryClient = useQueryClient()
  const chaveDocs = ['estudos-caso', id, 'documentos']
  const estudo = useQuery({
    queryKey: ['estudos-caso', id],
    queryFn: () => estudosCasoApi.obterPorId(id),
    enabled: id != null,
  })
  const documentos = useQuery({
    queryKey: chaveDocs,
    queryFn: () => estudosCasoApi.listarDocumentos(id),
    enabled: id != null,
  })
  const arquivosRef = useRef(null)
  const [aviso, setAviso] = useState({ id: null, texto: '' })
  const [recargaApos, setRecargaApos] = useState(null)
  const [paraRemover, setParaRemover] = useState(null)
  const [emAcao, setEmAcao] = useState(null)
  const avisar = (texto) => setAviso({ id, texto })

  function falhou(erro, opcoes) {
    const { texto, recarregar } = avaliarFalha(erro, opcoes)
    if (recarregar) {
      setRecargaApos(documentos.dataUpdatedAt)
      avisar(texto)
    } else {
      avisar('')
      notificar.erro(texto)
    }
  }

  const anexar = useMutation({
    mutationFn: (arquivos) => estudosCasoApi.anexarDocumentos(id, arquivos),
    onSuccess: (lista) => {
      queryClient.setQueryData(chaveDocs, lista)
      if (arquivosRef.current) arquivosRef.current.value = ''
      avisar('')
      notificar.sucesso('Documentos anexados com sucesso.')
    },
    onError: (erro) =>
      falhou(erro, {
        padrao: 'Não foi possível enviar os documentos.',
        confirmar:
          'Não foi possível confirmar o envio. Carregue os documentos novamente para conferir antes de reenviar.',
        recarregarSe: (status) => status !== 400 && status !== 413,
      }),
  })
  const remover = useMutation({
    mutationFn: (doc) => estudosCasoApi.removerDocumento(id, doc.idDocumento),
    onSuccess: (_vazio, doc) => {
      queryClient.setQueryData(chaveDocs, (atual = []) =>
        atual.filter((item) => item.idDocumento !== doc.idDocumento),
      )
      avisar('')
      notificar.sucesso('Documento removido com sucesso.')
    },
    onError: (erro) =>
      falhou(erro, {
        padrao: 'Não foi possível remover o documento.',
        confirmar:
          'Não foi possível confirmar a remoção. Carregue os documentos novamente para conferir o estado antes de tentar novamente.',
        recarregarSe: (status) => status !== 400 && status !== 404,
      }),
    onSettled: () => setParaRemover(null),
  })

  const dados = estudo.data
  const ocupado = anexar.isPending || remover.isPending
  const exigeRecarga = recargaApos === documentos.dataUpdatedAt
  const lista = documentos.data ?? []
  const pronto = Boolean(dados) && documentos.isSuccess

  const base =
    id == null
      ? 'Selecione um estudo para consultar seus documentos.'
      : estudo.isPending || documentos.isPending
        ? 'Carregando documentos…'
        : estudo.isError || documentos.isError
          ? mensagemDeErro(
              estudo.error ?? documentos.error,
              'Não foi possível consultar os documentos.',
            )
          : lista.length > 0
            ? `${lista.length} documento(s) vinculado(s).`
            : 'Nenhum documento vinculado a este estudo.'

  function enviar(evento) {
    evento.preventDefault()
    if (ocupado || exigeRecarga || !dados?.editavel) return
    const arquivos = Array.from(arquivosRef.current?.files ?? [])
    if (
      arquivos.length === 0 ||
      arquivos.length > MAX_ARQUIVOS ||
      arquivos.some((arquivo) => arquivo.size === 0 || arquivo.size > MAX_BYTES)
    ) {
      avisar('Selecione de 1 a 10 arquivos não vazios, com até 10 MB cada.')
      return
    }
    setParaRemover(null)
    anexar.mutate(arquivos)
  }

  async function abrirDocumento(doc, acao) {
    const visualizar = acao === 'visualizar'
    const janela = visualizar ? window.open('', '_blank') : null
    if (visualizar && !janela) {
      avisar('Permita a abertura de uma nova aba para visualizar o documento.')
      return
    }
    if (janela) janela.opener = null
    setEmAcao(`${doc.idDocumento}-${acao}`)
    try {
      const blob = await estudosCasoApi.obterArquivoDocumento(id, doc.idDocumento, acao)
      if (janela?.closed) return
      const url = URL.createObjectURL(blob)
      if (janela && TIPOS_INLINE.includes(blob.type)) {
        janela.location.replace(url)
        const vigia = setInterval(() => {
          if (!janela.closed) return
          clearInterval(vigia)
          URL.revokeObjectURL(url)
        }, 1000)
      } else {
        janela?.close()
        baixarBlobUrl(url, doc.nomeArquivo)
      }
    } catch (erro) {
      janela?.close()
      notificar.erro(mensagemDeErro(erro, 'Sem conexão com o servidor.'))
    } finally {
      setEmAcao(null)
    }
  }

  const podeEditar = Boolean(dados?.editavel) && !ocupado && !exigeRecarga

  return (
    <PaginaEstudoCaso
      titulo="Laudos e documentos"
      modo="documentos"
      idAtual={id}
      rota={(numero) => `/estudos-caso/${numero}/documentos`}
      tituloCard="Estudo selecionado"
      rotuloCarregar="Carregar documentos"
      ocupado={ocupado}
      mensagem={(aviso.id === id && aviso.texto) || base}
    >
      {pronto ? (
        <CardEstudo
          id={dados.idEstudoCaso}
          nome={dados.nomeEstudante}
          matricula={dados.matriculaEstudante}
          links={[
            {
              para: `/estudos-caso/${dados.idEstudoCaso}`,
              rotulo: dados.editavel ? 'Editar estudo' : 'Visualizar estudo',
            },
            {
              para: `/estudos-caso/${dados.idEstudoCaso}/situacao`,
              rotulo: 'Arquivamento e trancamento',
            },
          ]}
        >
          <div className="space-y-6">
            <form onSubmit={enviar} noValidate>
              <fieldset
                disabled={!podeEditar}
                className="space-y-4 rounded-clai-panel border border-clai-divider bg-clai-subtle p-4"
              >
                <legend className="px-1 text-sm font-semibold text-clai-ink">
                  Anexar laudos e documentos comprobatórios
                </legend>
                <Campo
                  ref={arquivosRef}
                  id="arquivos"
                  label="Arquivos"
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                  multiple
                  required
                  dica="PDF, JPG, PNG, DOC ou DOCX. Até 10 arquivos por envio, com 10 MB por arquivo."
                />
                <Button type="submit" variant="clai" disabled={!podeEditar}>
                  {anexar.isPending ? 'Enviando…' : 'Enviar documentos'}
                </Button>
              </fieldset>
            </form>
            {!dados.editavel && dados.motivoBloqueio ? (
              <p className="text-sm font-medium text-amber-700">{dados.motivoBloqueio}</p>
            ) : null}

            {paraRemover ? (
              <div
                role="alertdialog"
                aria-labelledby="titulo-confirmar-remocao"
                className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-900"
              >
                <p id="titulo-confirmar-remocao" className="font-semibold">
                  Confirmar remoção de {paraRemover.nomeArquivo}?
                </p>
                <p className="mt-1 text-xs text-red-800">
                  Esta operação remove permanentemente o documento selecionado deste estudo de caso.
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={ocupado}
                    onClick={() => remover.mutate(paraRemover)}
                    className="inline-flex h-8 items-center justify-center rounded-md bg-red-700 px-3 text-xs font-medium text-white hover:bg-red-800 disabled:opacity-60"
                  >
                    {remover.isPending ? 'Removendo…' : 'Confirmar remoção'}
                  </button>
                  <Button
                    type="button"
                    variant="clai-outline"
                    disabled={ocupado}
                    onClick={() => setParaRemover(null)}
                  >
                    Cancelar
                  </Button>
                </div>
              </div>
            ) : null}

            {lista.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="clai-table">
                  <caption className="sr-only">Documentos vinculados</caption>
                  <thead>
                    <tr>
                      {['Arquivo', 'Tamanho', 'Data', 'Ações'].map((titulo) => (
                        <th key={titulo} scope="col">
                          {titulo}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {lista.map((doc) => (
                      <tr key={doc.idDocumento} className="hover:bg-clai-subtle">
                        <td className="font-medium">{doc.nomeArquivo ?? 'Não informado'}</td>
                        <td>{(doc.tamanhoBytes / 1024).toFixed(1)} KB</td>
                        <td>{doc.dataUpload?.replace('T', ' ') ?? 'Não informado'}</td>
                        <td>
                          <div className="flex flex-wrap items-center gap-2">
                            {[
                              ['visualizar', 'Visualizar', 'Visualizar'],
                              ['download', 'Baixar', 'Baixar'],
                            ].map(([acao, rotulo, aria]) => (
                              <Button
                                key={acao}
                                type="button"
                                variant="clai-outline"
                                disabled={ocupado || emAcao === `${doc.idDocumento}-${acao}`}
                                aria-label={`${aria} ${doc.nomeArquivo}`}
                                onClick={() => void abrirDocumento(doc, acao)}
                              >
                                {rotulo}
                              </Button>
                            ))}
                            <button
                              type="button"
                              disabled={!podeEditar}
                              aria-label={`Remover ${doc.nomeArquivo}`}
                              onClick={() => setParaRemover(doc)}
                              className="inline-flex min-h-8 items-center justify-center rounded-clai-control border border-red-300 bg-clai-panel px-3 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              Remover
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
          </div>
        </CardEstudo>
      ) : null}
    </PaginaEstudoCaso>
  )
}
