import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useRef, useState, type FormEvent } from 'react'
import { Card } from '@/components/card'
import { StateMessage } from '@/components/state-message'
import { botaoPrimario, botaoSecundario, tituloSecao, campoAdmin, tabelaAdmin } from '@/styles/admin'
import { dataBr } from '@/utils/campos-estudo-caso'
import { anexarDocumentos, listarDocumentos, obterArquivoDocumento, removerDocumento } from '@/utils/estudos-caso'
import type { DocumentoEstudo } from '@/types/estudos'

const tiposVisualizaveis = new Set(['application/pdf', 'image/jpeg', 'image/png'])

function apresentarArquivo(blob: Blob, nome: string, janela?: Window) {
  const url = URL.createObjectURL(blob)
  // Dá tempo para o navegador consumir o blob antes de liberar a URL.
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
  if (janela && tiposVisualizaveis.has(blob.type)) {
    janela.location.replace(url)
  } else {
    janela?.close()
    const link = document.createElement('a')
    link.href = url
    link.download = nome
    link.click()
  }
}

interface DocumentosEstudoProps {
  idEstudoCaso: number
  editavel: boolean
}

export function DocumentosEstudo({ idEstudoCaso, editavel }: DocumentosEstudoProps) {
  const qc = useQueryClient()
  const chave = ['estudo-caso', idEstudoCaso, 'documentos']
  const arquivosRef = useRef<HTMLInputElement>(null)
  const [removendo, setRemovendo] = useState<number | null>(null)
  const consulta = useQuery({ queryKey: chave, queryFn: () => listarDocumentos(idEstudoCaso) })
  const atualizou = (lista: unknown) => qc.setQueryData(chave, lista)
  const anexar = useMutation({ mutationFn: (arquivos: File[]) => anexarDocumentos(idEstudoCaso, arquivos), onSuccess: atualizou })
  const remover = useMutation({
    mutationFn: (idDocumento: number) => removerDocumento(idEstudoCaso, idDocumento),
    onSuccess: (lista) => {
      atualizou(lista)
      setRemovendo(null)
    },
  })

  const abrir = useMutation({
    mutationFn: async ({ documento, acao, janela }: {
      documento: DocumentoEstudo
      acao: 'visualizar' | 'download'
      janela?: Window
    }) => {
      try {
        const blob = await obterArquivoDocumento(idEstudoCaso, documento.idDocumento, acao)
        apresentarArquivo(blob, documento.nomeArquivo, janela)
      } catch (erro) {
        janela?.close()
        throw erro
      }
    },
  })
  const [erroJanela, setErroJanela] = useState('')

  function abrirDocumento(documento: DocumentoEstudo, acao: 'visualizar' | 'download') {
    setErroJanela('')
    abrir.reset()
    if (acao === 'download') {
      abrir.mutate({ documento, acao })
      return
    }
    const janela = window.open('about:blank', '_blank')
    if (!janela) {
      setErroJanela('Permita a abertura de uma nova aba para visualizar o documento.')
      return
    }
    janela.opener = null
    abrir.mutate({ documento, acao, janela })
  }

  function enviar(e: FormEvent) {
    e.preventDefault()
    const arquivos = Array.from(arquivosRef.current?.files ?? [])
    anexar.mutate(arquivos, {
      onSuccess: () => {
        if (arquivosRef.current) arquivosRef.current.value = ''
      },
    })
  }

  const erro = abrir.error ?? anexar.error ?? remover.error

  return (
    <Card variant="admin" className="space-y-4 p-4" aria-labelledby="documentos-titulo">
      <h2 id="documentos-titulo" className={tituloSecao}>Laudos e documentos</h2>

      {consulta.isPending ? (
        <StateMessage kind="loading" />
      ) : consulta.isError ? (
        <StateMessage kind="error" message={consulta.error.message} />
      ) : consulta.data.length === 0 ? (
        <StateMessage kind="empty" message="Nenhum documento vinculado a este estudo." />
      ) : (
        <div className="overflow-x-auto">
          <table className={tabelaAdmin}>
            <caption className="sr-only">Documentos do estudo de caso</caption>
            <thead>
              <tr>{['Arquivo', 'Tamanho', 'Enviado em', 'Ações'].map((c) => <th key={c} scope="col">{c}</th>)}</tr>
            </thead>
            <tbody>
              {consulta.data.map((d) => (
                <tr key={d.idDocumento}>
                  <td>{d.nomeArquivo}</td>
                  <td>{(d.tamanhoBytes / 1024).toFixed(1)} KB</td>
                  <td>{dataBr(d.dataUpload)}</td>
                  <td>
                    <div className="flex flex-wrap gap-2">
                      {tiposVisualizaveis.has(d.tipoMime) && (
                        <button type="button" disabled={abrir.isPending} onClick={() => abrirDocumento(d, 'visualizar')} className={botaoSecundario}>
                          Visualizar {d.nomeArquivo}
                        </button>
                      )}
                      <button type="button" disabled={abrir.isPending} onClick={() => abrirDocumento(d, 'download')} className={botaoSecundario}>
                        Baixar {d.nomeArquivo}
                      </button>
                      {!editavel ? null : removendo === d.idDocumento ? (
                        <span className="flex gap-2">
                          <button type="button" disabled={remover.isPending} onClick={() => remover.mutate(d.idDocumento)} className={botaoPrimario}>
                            Confirmar remoção de {d.nomeArquivo}
                          </button>
                          <button type="button" onClick={() => setRemovendo(null)} className={botaoSecundario}>Cancelar</button>
                        </span>
                      ) : (
                        <button type="button" onClick={() => setRemovendo(d.idDocumento)} className={botaoSecundario}>
                          Remover {d.nomeArquivo}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editavel ? (
        <form onSubmit={enviar} className="space-y-2">
          <label htmlFor="arquivos-estudo" className="block text-xs font-medium">Anexar documentos</label>
          <input id="arquivos-estudo" ref={arquivosRef} type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" className={campoAdmin} />
          <small className="block text-xs text-admin-texto-suave">PDF, JPG, PNG, DOC ou DOCX. Até 10 arquivos por envio, com 10 MB por arquivo.</small>
          <button type="submit" disabled={anexar.isPending} className={botaoPrimario}>
            {anexar.isPending ? 'Enviando…' : 'Anexar'}
          </button>
        </form>
      ) : (
        <p className="text-xs text-admin-texto-suave">Este estudo não permite alterar documentos.</p>
      )}
      {abrir.isPending && <StateMessage kind="loading" message="Abrindo documento…" />}
      {erroJanela && <StateMessage kind="error" compact message={erroJanela} />}
      {erro && <StateMessage kind="error" compact message={erro.message} />}
    </Card>
  )
}
