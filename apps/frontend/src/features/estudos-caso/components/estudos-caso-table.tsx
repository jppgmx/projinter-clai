import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ApiError } from '@/shared/api/api-error';
import { Card } from '@/shared/components/card';
import { SITUACOES_LABEL } from '../campos-estudo-caso';
import { estudosCasoApi } from '../estudos-caso-api';
import type { ResumoEstudoCaso } from '../types';
import { Button, Input } from './form-controls';

interface EstudosCasoTableProps {
  modo: 'edicao' | 'documentos' | 'situacao';
  idSelecionado?: number | null;
  onSelecionarEstudo?: (idEstudoCaso: number) => void;
  refreshKey?: number;
}

export function EstudosCasoTable({
  modo,
  idSelecionado,
  onSelecionarEstudo,
  refreshKey = 0,
}: EstudosCasoTableProps) {
  const [matriculaFiltro, setMatriculaFiltro] = useState('');
  const [estudos, setEstudos] = useState<ResumoEstudoCaso[]>([]);
  const [mensagem, setMensagem] = useState('Carregando estudos de caso…');
  const [carregando, setCarregando] = useState(true);

  const carregarLista = async (matriculaBusca: string, signal?: AbortSignal) => {
    setCarregando(true);
    setMensagem('Carregando estudos de caso…');
    try {
      const lista = await estudosCasoApi.listar(matriculaBusca);
      if (signal?.aborted) return;
      setEstudos(lista);
      const limpa = matriculaBusca.trim();
      if (lista.length > 0) {
        setMensagem(
          `${lista.length} estudo(s) encontrado(s).${
            limpa ? ` Matrícula: ${limpa}.` : ' Exibindo todos.'
          }`,
        );
      } else {
        setMensagem(
          limpa
            ? 'Nenhum estudo encontrado para essa matrícula.'
            : 'Nenhum estudo de caso cadastrado.',
        );
      }
    } catch (error) {
      if (signal?.aborted || (error instanceof DOMException && error.name === 'AbortError')) {
        return;
      }
      setEstudos([]);
      if (error instanceof ApiError) {
        setMensagem(error.message);
      } else {
        setMensagem('Não foi possível consultar os estudos de caso. Tente novamente.');
      }
    } finally {
      if (!signal?.aborted) {
        setCarregando(false);
      }
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    void carregarLista(matriculaFiltro, controller.signal);
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void carregarLista(matriculaFiltro);
  };

  const handleMostrarTodos = () => {
    setMatriculaFiltro('');
    void carregarLista('');
  };

  return (
    <Card className="p-6">
      <h2 className="text-lg font-semibold text-slate-900">
        {modo === 'documentos'
          ? 'Selecione um estudo'
          : modo === 'situacao'
            ? 'Estudos de caso existentes'
            : 'Consultar estudos de caso'}
      </h2>

      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <Input
            id="matricula-filtro"
            name="matricula"
            label="Matrícula completa do estudante"
            value={matriculaFiltro}
            onChange={(event) => setMatriculaFiltro(event.target.value)}
            placeholder="Ex.: 2026123456"
          />
        </div>
        <div className="flex items-center gap-2">
          <Button type="submit" disabled={carregando}>
            {modo === 'situacao' ? 'Filtrar por matrícula' : 'Filtrar'}
          </Button>
          <Button
            type="button"
            variant="secondary"
            disabled={carregando}
            onClick={handleMostrarTodos}
          >
            Mostrar todos
          </Button>
        </div>
      </form>

      <p role="status" aria-live="polite" className="mt-3 text-sm text-slate-600">
        {mensagem}
      </p>

      {estudos.length > 0 ? (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Estudos de caso cadastrados</caption>
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
              <tr>
                <th scope="col" className="px-4 py-3">
                  Número
                </th>
                <th scope="col" className="px-4 py-3">
                  Matrícula
                </th>
                <th scope="col" className="px-4 py-3">
                  Estudante
                </th>
                <th scope="col" className="px-4 py-3">
                  Período letivo
                </th>
                <th scope="col" className="px-4 py-3">
                  Situação
                </th>
                <th scope="col" className="px-4 py-3">
                  Ação
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {estudos.map((estudo) => {
                const selecionado = idSelecionado === estudo.idEstudoCaso;
                return (
                  <tr
                    key={estudo.idEstudoCaso}
                    className={`transition-colors hover:bg-slate-50/75 ${
                      selecionado ? 'bg-brand-50/60' : ''
                    }`}
                  >
                    <td className="px-4 py-3 font-medium text-slate-900">
                      #{estudo.idEstudoCaso}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {estudo.matriculaEstudante ?? 'Não informado'}
                    </td>
                    <td className="px-4 py-3 text-slate-900">
                      {estudo.nomeEstudante ?? 'Não informado'}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {estudo.periodoLetivo ?? 'Não informado'}
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-800">
                        {SITUACOES_LABEL[estudo.status] ?? estudo.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
                        {onSelecionarEstudo ? (
                          <button
                            type="button"
                            onClick={() => onSelecionarEstudo(estudo.idEstudoCaso)}
                            className="text-brand-700 underline-offset-2 hover:underline"
                          >
                            {modo === 'situacao'
                              ? 'Selecionar estudo'
                              : modo === 'documentos'
                                ? 'Ver documentos'
                                : estudo.editavel
                                  ? 'Editar'
                                  : 'Visualizar'}
                          </button>
                        ) : null}

                        {modo !== 'edicao' ? (
                          <>
                            <span className="text-slate-300">|</span>
                            <Link
                              to={`/estudos-caso/${estudo.idEstudoCaso}`}
                              className="text-slate-700 underline-offset-2 hover:text-brand-700 hover:underline"
                            >
                              {estudo.editavel ? 'Atualizar estudo' : 'Visualizar estudo'}
                            </Link>
                          </>
                        ) : null}

                        {modo !== 'situacao' ? (
                          <>
                            <span className="text-slate-300">|</span>
                            <Link
                              to={`/estudos-caso/${estudo.idEstudoCaso}/situacao`}
                              className="text-slate-700 underline-offset-2 hover:text-brand-700 hover:underline"
                            >
                              Arquivamento e trancamento
                            </Link>
                          </>
                        ) : null}

                        {modo !== 'documentos' ? (
                          <>
                            <span className="text-slate-300">|</span>
                            <Link
                              to={`/estudos-caso/${estudo.idEstudoCaso}/documentos`}
                              className="text-slate-700 underline-offset-2 hover:text-brand-700 hover:underline"
                            >
                              Laudos e documentos
                            </Link>
                          </>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : null}
    </Card>
  );
}
