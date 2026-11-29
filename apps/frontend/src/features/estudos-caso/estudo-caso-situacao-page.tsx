import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ApiError } from '@/shared/api/api-error';
import { Card } from '@/shared/components/card';
import { EstudosCasoTable } from './components/estudos-caso-table';
import { Button, Input } from './components/form-controls';
import { estudosCasoApi } from './estudos-caso-api';
import type { SituacaoEstudoCaso } from './types';

function formatarSituacao(atual: SituacaoEstudoCaso): string {
  const estados: string[] = [];
  if (atual.arquivado) estados.push('Arquivado');
  if (atual.trancado) estados.push('Trancado');
  if (atual.dataFechamento) estados.push('Finalizado');
  return estados.join(' / ') || 'Em andamento';
}

export function EstudoCasoSituacaoPage() {
  const { id: idParam } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const idInicial = idParam ?? searchParams.get('id') ?? '';

  const [numeroBusca, setNumeroBusca] = useState(idInicial);
  const [situacao, setSituacao] = useState<SituacaoEstudoCaso | null>(null);
  const [motivoArquivamento, setMotivoArquivamento] = useState('');
  const [justificativaTrancamento, setJustificativaTrancamento] = useState('');
  const [erroMotivo, setErroMotivo] = useState('');
  const [erroJustificativa, setErroJustificativa] = useState('');
  const [mensagem, setMensagem] = useState(
    'Selecione um estudo na lista ou informe seu número.',
  );
  const [ocupado, setOcupado] = useState(false);
  const [exigeRecarga, setExigeRecarga] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const carregarSituacao = async (id: number, signal?: AbortSignal) => {
    if (!Number.isSafeInteger(id) || id < 1) return;
    setOcupado(true);
    setExigeRecarga(false);
    setSituacao(null);
    setMensagem('Carregando situação…');

    try {
      const dados = await estudosCasoApi.obterSituacao(id);
      if (signal?.aborted) return;

      if (dados.idEstudoCaso !== id) {
        throw new Error('Resposta inválida ao carregar a situação.');
      }

      setSituacao(dados);
      setMotivoArquivamento('');
      setJustificativaTrancamento('');
      setErroMotivo('');
      setErroJustificativa('');
      setNumeroBusca(String(id));
      setMensagem(
        'Situação carregada. Informe o motivo ou a justificativa para a ação desejada.',
      );
    } catch (error) {
      if (signal?.aborted || (error instanceof DOMException && error.name === 'AbortError')) {
        return;
      }
      if (error instanceof ApiError) {
        setMensagem(error.message);
      } else if (error instanceof Error) {
        setMensagem(error.message || 'Verifique a conexão e carregue novamente.');
      } else {
        setMensagem('Verifique a conexão e carregue novamente.');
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
    void carregarSituacao(id, controller.signal);
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idInicial]);

  const handleConsultaSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (ocupado) return;
    const id = Number(numeroBusca);
    if (!Number.isSafeInteger(id) || id < 1) return;
    navigate(`/estudos-caso/${id}/situacao`, { replace: true });
    void carregarSituacao(id);
  };

  const handleSelecionarNaTabela = (id: number) => {
    if (ocupado) return;
    setNumeroBusca(String(id));
    navigate(`/estudos-caso/${id}/situacao`, { replace: true });
    void carregarSituacao(id);
  };

  const handleArquivar = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (ocupado || exigeRecarga || !situacao || situacao.arquivado) return;

    const motivo = motivoArquivamento.trim();
    if (!motivo) {
      setErroMotivo('Preencha este campo.');
      return;
    }

    setErroMotivo('');
    setOcupado(true);
    setMensagem('Arquivando estudo…');

    try {
      const atualizada = await estudosCasoApi.arquivar(situacao.idEstudoCaso, motivo);
      setSituacao(atualizada);
      setMotivoArquivamento('');
      setRefreshKey((k) => k + 1);
      setMensagem('Estudo arquivado. Motivo e data registrados.');
    } catch (error) {
      if (error instanceof ApiError) {
        const precisaRecarregar = error.status !== 400;
        setExigeRecarga(precisaRecarregar);
        if (error.campos?.motivo) {
          setErroMotivo(error.campos.motivo);
        }
        setMensagem(
          (error.message || 'Não foi possível concluir a operação.') +
            (precisaRecarregar
              ? ' Carregue a situação novamente antes de reenviar.'
              : ''),
        );
      } else {
        setExigeRecarga(true);
        setMensagem(
          'Não foi possível confirmar a operação. Carregue a situação novamente para verificar o resultado antes de reenviar. O texto foi mantido na tela.',
        );
      }
    } finally {
      setOcupado(false);
    }
  };

  const handleDesarquivar = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (ocupado || exigeRecarga || !situacao?.arquivado) return;

    setOcupado(true);
    setMensagem('Desarquivando estudo…');

    try {
      const atualizada = await estudosCasoApi.desarquivar(situacao.idEstudoCaso);
      setSituacao(atualizada);
      setRefreshKey((k) => k + 1);
      setMensagem(
        'Estudo desarquivado. Use Atualizar estudo de caso para editar, se não houver outro bloqueio.',
      );
    } catch (error) {
      if (error instanceof ApiError) {
        const precisaRecarregar = error.status !== 400;
        setExigeRecarga(precisaRecarregar);
        setMensagem(
          (error.message || 'Não foi possível concluir a operação.') +
            (precisaRecarregar
              ? ' Carregue a situação novamente antes de reenviar.'
              : ''),
        );
      } else {
        setExigeRecarga(true);
        setMensagem(
          'Não foi possível confirmar a operação. Carregue a situação novamente para verificar o resultado antes de reenviar.',
        );
      }
    } finally {
      setOcupado(false);
    }
  };

  const handleTrancar = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (
      ocupado ||
      exigeRecarga ||
      !situacao ||
      situacao.arquivado ||
      situacao.trancado ||
      Boolean(situacao.dataFechamento)
    ) {
      return;
    }

    const justificativa = justificativaTrancamento.trim();
    if (!justificativa) {
      setErroJustificativa('Preencha este campo.');
      return;
    }

    setErroJustificativa('');
    setOcupado(true);
    setMensagem('Trancando estudo…');

    try {
      const atualizada = await estudosCasoApi.trancar(
        situacao.idEstudoCaso,
        justificativa,
      );
      setSituacao(atualizada);
      setJustificativaTrancamento('');
      setRefreshKey((k) => k + 1);
      setMensagem('Estudo trancado. Justificativa e data registradas.');
    } catch (error) {
      if (error instanceof ApiError) {
        const precisaRecarregar = error.status !== 400;
        setExigeRecarga(precisaRecarregar);
        if (error.campos?.justificativa) {
          setErroJustificativa(error.campos.justificativa);
        }
        setMensagem(
          (error.message || 'Não foi possível concluir a operação.') +
            (precisaRecarregar
              ? ' Carregue a situação novamente antes de reenviar.'
              : ''),
        );
      } else {
        setExigeRecarga(true);
        setMensagem(
          'Não foi possível confirmar a operação. Carregue a situação novamente para verificar o resultado antes de reenviar. O texto foi mantido na tela.',
        );
      }
    } finally {
      setOcupado(false);
    }
  };

  const bloqueadoEdicao = Boolean(
    situacao && (situacao.arquivado || situacao.trancado || situacao.dataFechamento),
  );

  const orientacaoEdicao = situacao
    ? situacao.arquivado
      ? 'Desarquive para remover o bloqueio de arquivamento. Outros bloqueios, como trancamento ou fechamento, permanecem.'
      : situacao.trancado || situacao.dataFechamento
        ? 'A edição permanece bloqueada pelo trancamento ou fechamento.'
        : 'Abra Atualizar estudo de caso, altere os campos e clique em Salvar alterações.'
    : '';

  const bloqueioArquivar = situacao?.arquivado ? 'Este estudo já está arquivado.' : '';
  const bloqueioTrancar = situacao
    ? situacao.arquivado
      ? 'Estudo arquivado não pode ser trancado.'
      : situacao.trancado
        ? 'Este estudo já está trancado.'
        : situacao.dataFechamento
          ? 'Estudo finalizado não pode ser trancado.'
          : ''
    : '';

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/estudos-caso"
          className="text-sm font-medium text-brand-700 hover:underline"
        >
          ← Atualizar estudos de caso
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
          Arquivamento e trancamento de estudo de caso
        </h1>
      </div>

      <EstudosCasoTable
        modo="situacao"
        idSelecionado={situacao?.idEstudoCaso}
        onSelecionarEstudo={handleSelecionarNaTabela}
        refreshKey={refreshKey}
      />

      <Card className="p-6">
        <h2 className="text-lg font-semibold text-slate-900">Estudo selecionado</h2>
        <p className="mt-1 text-xs text-slate-500">
          Use a matrícula no filtro acima. O número do estudo é o identificador exibido na primeira coluna da lista.
        </p>

        <form
          onSubmit={handleConsultaSubmit}
          className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end"
        >
          <div className="sm:w-64">
            <Input
              id="id-estudo"
              type="number"
              min={1}
              max={2147483647}
              step={1}
              required
              disabled={ocupado}
              label="Número do estudo de caso"
              value={numeroBusca}
              onChange={(e) => setNumeroBusca(e.target.value)}
            />
          </div>
          <Button type="submit" disabled={ocupado}>
            Carregar situação
          </Button>
        </form>

        <p
          role="status"
          aria-live="polite"
          className="mt-4 rounded-lg bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700"
        >
          {mensagem}
        </p>

        {situacao ? (
          <section className="mt-6 space-y-6">
            <div className="rounded-lg border border-slate-200 bg-slate-50/75 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Estudo de caso {situacao.idEstudoCaso}
                  </h3>
                  <p className="text-sm text-slate-700">
                    Matrícula: {situacao.matriculaEstudante ?? 'Não informado'}
                  </p>
                </div>
                <Link
                  to={`/estudos-caso/${situacao.idEstudoCaso}`}
                  className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  {bloqueadoEdicao
                    ? 'Visualizar estudo (edição bloqueada)'
                    : 'Atualizar estudo de caso'}
                </Link>
              </div>

              <dl className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Situação
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-slate-900">
                    {formatarSituacao(situacao)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Data de fechamento
                  </dt>
                  <dd className="mt-1 text-sm text-slate-700">
                    {situacao.dataFechamento ?? 'Não informado'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Data do arquivamento
                  </dt>
                  <dd className="mt-1 text-sm text-slate-700">
                    {situacao.dataArquivamento?.replace('T', ' ') ?? 'Não informado'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Motivo do arquivamento
                  </dt>
                  <dd className="mt-1 text-sm text-slate-700">
                    {situacao.motivoArquivamento ?? 'Não informado'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Data do trancamento
                  </dt>
                  <dd className="mt-1 text-sm text-slate-700">
                    {situacao.dataTrancamento?.replace('T', ' ') ?? 'Não informado'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Justificativa do trancamento
                  </dt>
                  <dd className="mt-1 text-sm text-slate-700">
                    {situacao.justificativaTrancamento ?? 'Não informado'}
                  </dd>
                </div>
              </dl>

              <p className="mt-4 text-xs text-slate-600">{orientacaoEdicao}</p>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <section className="space-y-4 rounded-lg border border-slate-200 p-5">
                <h3 className="text-base font-semibold text-slate-900">
                  Arquivar estudo de caso
                </h3>
                <p className="text-xs text-slate-500">
                  O arquivamento preserva os dados e impede a edição do estudo.
                </p>

                <form onSubmit={handleArquivar} noValidate>
                  <fieldset
                    disabled={ocupado || exigeRecarga || situacao.arquivado}
                    className="space-y-3"
                  >
                    <legend className="text-xs font-semibold text-slate-700">
                      Motivo obrigatório
                    </legend>
                    <div>
                      <label
                        htmlFor="motivo"
                        className="mb-1.5 block text-sm font-medium text-slate-700"
                      >
                        Motivo do arquivamento
                      </label>
                      <textarea
                        id="motivo"
                        name="motivo"
                        rows={4}
                        required
                        value={motivoArquivamento}
                        aria-invalid={Boolean(erroMotivo)}
                        onChange={(e) => {
                          setMotivoArquivamento(e.target.value);
                          setErroMotivo('');
                        }}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20 disabled:bg-slate-50"
                      />
                      {erroMotivo ? (
                        <small className="mt-1 block text-xs text-red-600">
                          {erroMotivo}
                        </small>
                      ) : null}
                    </div>
                    <Button
                      type="submit"
                      disabled={ocupado || exigeRecarga || situacao.arquivado}
                    >
                      Arquivar estudo
                    </Button>
                  </fieldset>
                </form>

                {bloqueioArquivar ? (
                  <p className="text-xs font-medium text-amber-700">
                    {bloqueioArquivar}
                  </p>
                ) : null}

                <form
                  onSubmit={handleDesarquivar}
                  className="border-t border-slate-200 pt-4"
                >
                  <p className="mb-3 text-xs text-slate-500">
                    Desarquivar remove a marcação, a data e o motivo do arquivamento atual. Trancamento e fechamento são preservados.
                  </p>
                  <Button
                    type="submit"
                    variant="secondary"
                    disabled={ocupado || exigeRecarga || !situacao.arquivado}
                  >
                    Desarquivar estudo
                  </Button>
                </form>
              </section>

              <section className="space-y-4 rounded-lg border border-slate-200 p-5">
                <h3 className="text-base font-semibold text-slate-900">
                  Trancar estudo de caso
                </h3>
                <p className="text-xs text-slate-500">
                  O trancamento preserva os dados e impede a edição. Estudos arquivados ou finalizados não podem ser trancados.
                </p>

                <form onSubmit={handleTrancar} noValidate>
                  <fieldset
                    disabled={
                      ocupado ||
                      exigeRecarga ||
                      situacao.arquivado ||
                      situacao.trancado ||
                      Boolean(situacao.dataFechamento)
                    }
                    className="space-y-3"
                  >
                    <legend className="text-xs font-semibold text-slate-700">
                      Justificativa obrigatória
                    </legend>
                    <div>
                      <label
                        htmlFor="justificativa"
                        className="mb-1.5 block text-sm font-medium text-slate-700"
                      >
                        Justificativa do trancamento
                      </label>
                      <textarea
                        id="justificativa"
                        name="justificativa"
                        rows={4}
                        required
                        value={justificativaTrancamento}
                        aria-invalid={Boolean(erroJustificativa)}
                        onChange={(e) => {
                          setJustificativaTrancamento(e.target.value);
                          setErroJustificativa('');
                        }}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20 disabled:bg-slate-50"
                      />
                      {erroJustificativa ? (
                        <small className="mt-1 block text-xs text-red-600">
                          {erroJustificativa}
                        </small>
                      ) : null}
                    </div>
                    <Button
                      type="submit"
                      disabled={
                        ocupado ||
                        exigeRecarga ||
                        situacao.arquivado ||
                        situacao.trancado ||
                        Boolean(situacao.dataFechamento)
                      }
                    >
                      Trancar estudo
                    </Button>
                  </fieldset>
                </form>

                {bloqueioTrancar ? (
                  <p className="text-xs font-medium text-amber-700">
                    {bloqueioTrancar}
                  </p>
                ) : null}
              </section>
            </div>
          </section>
        ) : null}
      </Card>
    </div>
  );
}
