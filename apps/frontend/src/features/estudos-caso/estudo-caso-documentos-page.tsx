import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ApiError } from '@/shared/api/api-error';
import { Card } from '@/shared/components/card';
import { EstudosCasoTable } from './components/estudos-caso-table';
import { Button, Input } from './components/form-controls';
import { estudosCasoApi } from './estudos-caso-api';
import type { DocumentoResumo, EstudoCasoEdicao } from './types';

const TIPOS_INLINE = ['application/pdf', 'image/jpeg', 'image/png'];

function baixarBlobUrl(url: string, nome: string) {
  const link = document.createElement('a');
  link.href = url;
  link.download = nome;
  document.body.append(link);
  try {
    link.click();
  } finally {
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

export function EstudoCasoDocumentosPage() {
  const { id: idParam } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const idInicial = idParam ?? searchParams.get('id') ?? '';

  const [numeroBusca, setNumeroBusca] = useState(idInicial);
  const [estudo, setEstudo] = useState<EstudoCasoEdicao | null>(null);
  const [documentos, setDocumentos] = useState<DocumentoResumo[]>([]);
  const [mensagem, setMensagem] = useState(
    'Selecione um estudo para consultar seus documentos.',
  );
  const [ocupado, setOcupado] = useState(false);
  const [recargaNecessaria, setRecargaNecessaria] = useState(false);
  const [documentoEmAcao, setDocumentoEmAcao] = useState<string | null>(null);
  const [documentoParaRemover, setDocumentoParaRemover] =
    useState<DocumentoResumo | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const carregarDocumentos = async (id: number, signal?: AbortSignal) => {
    if (!Number.isSafeInteger(id) || id < 1) return;
    setOcupado(true);
    setEstudo(null);
    setDocumentos([]);
    setDocumentoParaRemover(null);
    setMensagem('Carregando documentos…');

    try {
      const [atual, lista] = await Promise.all([
        estudosCasoApi.obterPorId(id),
        estudosCasoApi.listarDocumentos(id),
      ]);
      if (signal?.aborted) return;

      setEstudo(atual);
      setDocumentos(lista);
      setRecargaNecessaria(false);
      setNumeroBusca(String(id));
      setMensagem(
        lista.length > 0
          ? `${lista.length} documento(s) vinculado(s).`
          : 'Nenhum documento vinculado a este estudo.',
      );
    } catch (error) {
      if (signal?.aborted || (error instanceof DOMException && error.name === 'AbortError')) {
        return;
      }
      if (error instanceof ApiError) {
        setMensagem(error.message);
      } else {
        setMensagem('Não foi possível consultar os documentos.');
      }
    } finally {
      if (!signal?.aborted) {
        setOcupado(false);
      }
    }
  };

  useEffect(() => {
    const id = Number(idInicial);
    if (!Number.isSafeInteger(id) || id < 1) return;
    const controller = new AbortController();
    void carregarDocumentos(id, controller.signal);
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idInicial]);

  const handleConsultaSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (ocupado) return;
    const id = Number(numeroBusca);
    if (!Number.isSafeInteger(id) || id < 1) return;
    navigate(`/estudos-caso/${id}/documentos`, { replace: true });
    void carregarDocumentos(id);
  };

  const handleSelecionarNaTabela = (id: number) => {
    if (ocupado) return;
    setNumeroBusca(String(id));
    navigate(`/estudos-caso/${id}/documentos`, { replace: true });
    void carregarDocumentos(id);
  };

  const handleEnvioDocumentos = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (ocupado || recargaNecessaria || !estudo?.editavel) return;

    const arquivos = fileInputRef.current?.files
      ? Array.from(fileInputRef.current.files)
      : [];

    if (
      arquivos.length === 0 ||
      arquivos.length > 10 ||
      arquivos.some((f) => f.size > 10 * 1024 * 1024 || f.size === 0)
    ) {
      setMensagem('Selecione de 1 a 10 arquivos não vazios, com até 10 MB cada.');
      return;
    }

    setOcupado(true);
    setDocumentoParaRemover(null);
    try {
      const resultado = await estudosCasoApi.anexarDocumentos(
        estudo.idEstudoCaso,
        arquivos,
      );
      setDocumentos(resultado);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      setMensagem('Documentos anexados com sucesso.');
    } catch (error) {
      if (error instanceof ApiError) {
        const precisaRecarga = error.status !== 400 && error.status !== 413;
        setRecargaNecessaria(precisaRecarga);
        setMensagem(
          (error.message || 'Não foi possível enviar os documentos.') +
            (precisaRecarga ? ' Carregue os documentos novamente antes de reenviar.' : ''),
        );
      } else {
        setRecargaNecessaria(true);
        setMensagem(
          'Não foi possível confirmar o envio. Carregue os documentos novamente para conferir antes de reenviar.',
        );
      }
    } finally {
      setOcupado(false);
    }
  };

  const handleAbrirDocumento = async (
    doc: DocumentoResumo,
    acao: 'visualizar' | 'download',
  ) => {
    if (!estudo) return;
    const visualizar = acao === 'visualizar';
    const janela = visualizar ? window.open('', '_blank') : null;
    if (visualizar && !janela) {
      setMensagem('Permita a abertura de uma nova aba para visualizar o documento.');
      return;
    }
    if (janela) {
      janela.opener = null;
    }

    const chaveAcao = `${doc.idDocumento}-${acao}`;
    setDocumentoEmAcao(chaveAcao);

    try {
      const blob = await estudosCasoApi.obterArquivoDocumento(
        estudo.idEstudoCaso,
        doc.idDocumento,
        acao,
      );
      if (janela?.closed) return;

      const blobUrl = URL.createObjectURL(blob);
      if (janela && TIPOS_INLINE.includes(blob.type)) {
        try {
          janela.location.replace(blobUrl);
        } catch (err) {
          URL.revokeObjectURL(blobUrl);
          throw err;
        }
        const verificarAba = setInterval(() => {
          if (!janela.closed) return;
          clearInterval(verificarAba);
          URL.revokeObjectURL(blobUrl);
        }, 1000);
      } else {
        janela?.close();
        baixarBlobUrl(blobUrl, doc.nomeArquivo);
      }
    } catch (error) {
      janela?.close();
      if (error instanceof ApiError) {
        setMensagem(error.message || 'Não foi possível abrir o documento.');
      } else {
        setMensagem('Sem conexão com o servidor.');
      }
    } finally {
      setDocumentoEmAcao(null);
    }
  };

  const handleConfirmarRemocao = async () => {
    if (ocupado || recargaNecessaria || !estudo?.editavel || !documentoParaRemover) {
      return;
    }

    const alvo = documentoParaRemover;
    const chaveAcao = `${alvo.idDocumento}-remover`;
    setOcupado(true);
    setDocumentoEmAcao(chaveAcao);

    try {
      await estudosCasoApi.removerDocumento(estudo.idEstudoCaso, alvo.idDocumento);
      setDocumentos((atual) =>
        atual.filter((item) => item.idDocumento !== alvo.idDocumento),
      );
      setDocumentoParaRemover(null);
      setMensagem('Documento removido com sucesso.');
    } catch (error) {
      setDocumentoParaRemover(null);
      if (error instanceof ApiError) {
        if (error.status === null || error.status === 0) {
          setRecargaNecessaria(true);
          setMensagem(
            'Não foi possível confirmar a remoção. Carregue os documentos novamente para conferir o estado antes de tentar novamente.',
          );
        } else {
          const precisaRecarga = error.status !== 400 && error.status !== 404;
          if (precisaRecarga) {
            setRecargaNecessaria(true);
          }
          setMensagem(
            (error.message || 'Não foi possível remover o documento.') +
              (precisaRecarga
                ? ' Carregue os documentos novamente antes de tentar novamente.'
                : ''),
          );
        }
      } else {
        setRecargaNecessaria(true);
        setMensagem(
          'Não foi possível confirmar a remoção. Carregue os documentos novamente para conferir o estado antes de tentar novamente.',
        );
      }
    } finally {
      setOcupado(false);
      setDocumentoEmAcao(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/estudos-caso"
          className="text-sm font-medium text-brand-700 hover:underline"
        >
          ← Voltar para estudos de caso
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
          Documentos do estudo de caso
        </h1>
      </div>

      <EstudosCasoTable
        modo="documentos"
        idSelecionado={estudo?.idEstudoCaso}
        onSelecionarEstudo={handleSelecionarNaTabela}
      />

      <Card className="p-6">
        <form
          onSubmit={handleConsultaSubmit}
          className="flex flex-col gap-3 sm:flex-row sm:items-end"
        >
          <div className="sm:w-72">
            <Input
              id="id-estudo"
              type="number"
              min={1}
              max={2147483647}
              required
              disabled={ocupado}
              label="Número interno do estudo de caso"
              value={numeroBusca}
              onChange={(e) => setNumeroBusca(e.target.value)}
            />
          </div>
          <Button type="submit" disabled={ocupado}>
            Carregar documentos
          </Button>
        </form>

        <p
          role="status"
          aria-live="polite"
          className="mt-4 rounded-lg bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700"
        >
          {mensagem}
        </p>

        {estudo ? (
          <section className="mt-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
              <h2 className="text-lg font-semibold text-slate-900">
                Estudo {estudo.idEstudoCaso} — {estudo.nomeEstudante}
              </h2>
              <div className="flex items-center gap-2 text-xs font-medium">
                <Link
                  to={`/estudos-caso/${estudo.idEstudoCaso}`}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-slate-700 hover:bg-slate-50"
                >
                  {estudo.editavel ? 'Editar estudo' : 'Visualizar estudo'}
                </Link>
                <Link
                  to={`/estudos-caso/${estudo.idEstudoCaso}/situacao`}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-slate-700 hover:bg-slate-50"
                >
                  Arquivamento e trancamento
                </Link>
              </div>
            </div>

            <form onSubmit={handleEnvioDocumentos} noValidate>
              <fieldset
                disabled={ocupado || recargaNecessaria || !estudo.editavel}
                className="space-y-4 rounded-lg border border-slate-200 bg-slate-50/50 p-4"
              >
                <legend className="px-1 text-sm font-semibold text-slate-900">
                  Anexar laudos e documentos comprobatórios
                </legend>

                <div>
                  <label
                    htmlFor="arquivos"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Arquivos
                  </label>
                  <input
                    ref={fileInputRef}
                    id="arquivos"
                    name="arquivos"
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                    multiple
                    required
                    className="block w-full text-sm text-slate-700 file:mr-4 file:rounded-lg file:border-0 file:bg-brand-50 file:px-4 file:py-2 file:text-sm file:font-medium file:text-brand-700 hover:file:bg-brand-100"
                  />
                  <small className="mt-1.5 block text-xs text-slate-500">
                    PDF, JPG, PNG, DOC ou DOCX. Até 10 arquivos por envio, com 10 MB por arquivo.
                  </small>
                </div>

                <div>
                  <Button
                    type="submit"
                    disabled={ocupado || recargaNecessaria || !estudo.editavel}
                  >
                    Enviar documentos
                  </Button>
                </div>
              </fieldset>
            </form>

            {!estudo.editavel && estudo.motivoBloqueio ? (
              <p className="text-sm font-medium text-amber-700">
                {estudo.motivoBloqueio}
              </p>
            ) : null}

            {documentoParaRemover ? (
              <div
                role="alertdialog"
                aria-labelledby="titulo-confirmar-remocao"
                className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-900"
              >
                <p id="titulo-confirmar-remocao" className="font-semibold">
                  Confirmar remoção de {documentoParaRemover.nomeArquivo}?
                </p>
                <p className="mt-1 text-xs text-red-800">
                  Esta operação remove permanentemente o documento selecionado deste estudo de caso.
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={ocupado}
                    onClick={() => void handleConfirmarRemocao()}
                    className="inline-flex h-8 items-center justify-center rounded-md bg-red-700 px-3 text-xs font-medium text-white hover:bg-red-800 disabled:opacity-60"
                  >
                    {documentoEmAcao === `${documentoParaRemover.idDocumento}-remover`
                      ? 'Removendo…'
                      : 'Confirmar remoção'}
                  </button>
                  <button
                    type="button"
                    disabled={ocupado}
                    onClick={() => setDocumentoParaRemover(null)}
                    className="inline-flex h-8 items-center justify-center rounded-md border border-gray-300 bg-white px-3 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            ) : null}

            {documentos.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <caption className="sr-only">Documentos vinculados</caption>
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
                    <tr>
                      <th scope="col" className="px-4 py-3">
                        Arquivo
                      </th>
                      <th scope="col" className="px-4 py-3">
                        Tamanho
                      </th>
                      <th scope="col" className="px-4 py-3">
                        Data
                      </th>
                      <th scope="col" className="px-4 py-3">
                        Ações
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {documentos.map((doc) => (
                      <tr key={doc.idDocumento} className="hover:bg-slate-50/75">
                        <td className="px-4 py-3 font-medium text-slate-900">
                          {doc.nomeArquivo ?? 'Não informado'}
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {(doc.tamanhoBytes / 1024).toFixed(1)} KB
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {doc.dataUpload?.replace('T', ' ') ?? 'Não informado'}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap items-center gap-2">
                            <Button
                              type="button"
                              variant="secondary"
                              className="h-8 px-3 text-xs"
                              disabled={
                                ocupado ||
                                documentoEmAcao === `${doc.idDocumento}-visualizar`
                              }
                              aria-label={`Visualizar ${doc.nomeArquivo}`}
                              onClick={() =>
                                void handleAbrirDocumento(doc, 'visualizar')
                              }
                            >
                              Visualizar
                            </Button>
                            <Button
                              type="button"
                              variant="secondary"
                              className="h-8 px-3 text-xs"
                              disabled={
                                ocupado ||
                                documentoEmAcao === `${doc.idDocumento}-download`
                              }
                              aria-label={`Baixar ${doc.nomeArquivo}`}
                              onClick={() => void handleAbrirDocumento(doc, 'download')}
                            >
                              Baixar
                            </Button>
                            <button
                              type="button"
                              disabled={
                                ocupado ||
                                recargaNecessaria ||
                                !estudo.editavel ||
                                documentoEmAcao === `${doc.idDocumento}-remover`
                              }
                              aria-label={`Remover ${doc.nomeArquivo}`}
                              onClick={() => setDocumentoParaRemover(doc)}
                              className="inline-flex h-8 items-center justify-center rounded-md border border-red-300 bg-white px-3 text-xs font-medium text-red-700 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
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
          </section>
        ) : null}
      </Card>
    </div>
  );
}
