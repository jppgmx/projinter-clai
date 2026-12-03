import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ApiError } from '@/shared/api/api-error';
import { StatusBadge } from '@/shared/components/status-badge';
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
    <div className="space-y-3">
      <Card variant="clai" className="p-4">
        <h2 className="text-[15px] font-semibold text-clai-ink">
          {modo === 'documentos' ? 'Selecionar estudo' : modo === 'situacao' ? 'Filtrar estudos' : 'Buscar estudo de caso'}
        </h2>
        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="min-w-0 sm:w-64">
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
              {modo === 'situacao' ? 'Filtrar por matrícula' : 'Buscar'}
            </Button>
            <Button
              type="button"
              variant="secondary"
              disabled={carregando}
              onClick={handleMostrarTodos}
            >
              Limpar
            </Button>
          </div>
        </form>
      </Card>

      <Card variant="clai" className="p-4">
        <h2 className="text-[15px] font-semibold text-clai-ink">
          {modo === 'situacao' ? 'Situação dos estudos' : 'Resultados'}
        </h2>
        <p role="status" aria-live="polite" className="mt-2 text-xs text-clai-text">
          {mensagem}
        </p>

        {estudos.length > 0 ? (
          <div className="mt-3 overflow-x-auto">
            <table className="clai-table">
              <caption className="sr-only">Estudos de caso cadastrados</caption>
              <thead>
                <tr>
                  <th scope="col">
                    Número
                  </th>
                  <th scope="col">
                    Matrícula
                  </th>
                  <th scope="col">
                    Estudante
                  </th>
                  <th scope="col">
                    Período letivo
                  </th>
                  <th scope="col">
                    Situação
                  </th>
                  <th scope="col">
                    Ação
                  </th>
                </tr>
              </thead>
              <tbody>
                {estudos.map((estudo) => {
                  const selecionado = idSelecionado === estudo.idEstudoCaso;
                  return (
                    <tr
                      key={estudo.idEstudoCaso}
                      className={`transition-colors hover:bg-slate-50/75 ${
                        selecionado ? 'bg-clai-progress/60' : ''
                      }`}
                    >
                      <td className="font-medium text-slate-900">
                        #{estudo.idEstudoCaso}
                      </td>
                      <td className="text-slate-700">
                        {estudo.matriculaEstudante ?? 'Não informado'}
                      </td>
                      <td className="text-slate-900">
                        {estudo.nomeEstudante ?? 'Não informado'}
                      </td>
                      <td className="text-slate-700">
                        {estudo.periodoLetivo ?? 'Não informado'}
                      </td>
                      <td className="text-slate-700">
                        <StatusBadge
                          variant={estudo.status === 'EM_ANDAMENTO' ? 'progress' : 'neutral'}
                          label={SITUACOES_LABEL[estudo.status] ?? estudo.status}
                        />
                      </td>
                      <td>
                        <div className="flex w-max items-center gap-2 text-xs font-medium whitespace-nowrap">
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
    </div>
  );
}
