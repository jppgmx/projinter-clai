import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ApiError } from '@/shared/api/api-error';
import { Card } from '@/shared/components/card';
import {
  CAMPOS_PROFISSIONAIS,
  CAMPOS_SIM_NAO,
  CAMPOS_TEXTO_ESTUDO_CASO,
  ORIGENS_ENCAMINHAMENTO,
  SECOES_ESTUDO_CASO,
  validarSimComDescricao,
} from './campos-estudo-caso';
import { EstudosCasoTable } from './components/estudos-caso-table';
import { Button, Input } from './components/form-controls';
import { estudosCasoApi } from './estudos-caso-api';
import type { EstudoCasoEdicao, ProfissionalResponsavel } from './types';

export function EstudosCasoEditPage() {
  const { id: idParam } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const idInicial = idParam ?? searchParams.get('id') ?? '';

  const [numeroBusca, setNumeroBusca] = useState(idInicial);
  const [estudoAtual, setEstudoAtual] = useState<EstudoCasoEdicao | null>(null);
  const [profissionais, setProfissionais] = useState<ProfissionalResponsavel[]>([]);

  const [camposTexto, setCamposTexto] = useState<Record<string, string>>({});
  const [camposProfissionais, setCamposProfissionais] = useState<Record<string, string>>({});
  const [errosCampos, setErrosCampos] = useState<Record<string, string>>({});

  const [mensagem, setMensagem] = useState(
    'Selecione um estudo na lista ou informe seu número para carregar os dados.',
  );
  const [carregando, setCarregando] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [recarregarNecessario, setRecarregarNecessario] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const sincronizarEstado = (estudo: EstudoCasoEdicao) => {
    const mapaTexto: Record<string, string> = {};
    CAMPOS_TEXTO_ESTUDO_CASO.forEach((chave) => {
      mapaTexto[chave] = estudo.campos[chave] ?? '';
    });
    const mapaProf: Record<string, string> = {};
    CAMPOS_PROFISSIONAIS.forEach((chave) => {
      const valor = estudo.profissionais[chave];
      mapaProf[chave] = valor != null ? String(valor) : '';
    });

    setCamposTexto(mapaTexto);
    setCamposProfissionais(mapaProf);
    setEstudoAtual(estudo);
    setErrosCampos({});
  };

  const carregarEstudo = async (id: number, signal?: AbortSignal) => {
    if (!Number.isSafeInteger(id) || id < 1) return;
    setCarregando(true);
    setRecarregarNecessario(false);
    setEstudoAtual(null);
    setMensagem('Carregando estudo…');

    try {
      const [estudo, listaProfissionais] = await Promise.all([
        estudosCasoApi.obterPorId(id),
        estudosCasoApi.listarProfissionais(),
      ]);
      if (signal?.aborted) return;

      setProfissionais(listaProfissionais);
      sincronizarEstado(estudo);
      setNumeroBusca(String(id));
      setMensagem(
        estudo.editavel
          ? 'Dados carregados. Altere os campos necessários e salve.'
          : estudo.motivoBloqueio ?? 'Edição bloqueada para este estudo.',
      );
    } catch (error) {
      if (signal?.aborted || (error instanceof DOMException && error.name === 'AbortError')) {
        return;
      }
      if (error instanceof ApiError) {
        setMensagem(error.message);
      } else {
        setMensagem('Verifique a conexão e tente carregar novamente.');
      }
    } finally {
      if (!signal?.aborted) {
        setCarregando(false);
      }
    }
  };

  useEffect(() => {
    const id = Number(idInicial);
    if (!Number.isSafeInteger(id) || id < 1) return;
    const controller = new AbortController();
    void carregarEstudo(id, controller.signal);
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idInicial]);

  const handleConsultaSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (salvando) return;
    const id = Number(numeroBusca);
    if (!Number.isSafeInteger(id) || id < 1) return;
    navigate(`/estudos-caso/${id}`, { replace: true });
    void carregarEstudo(id);
  };

  const handleSelecionarNaTabela = (id: number) => {
    if (salvando) return;
    setNumeroBusca(String(id));
    navigate(`/estudos-caso/${id}`, { replace: true });
    void carregarEstudo(id);
  };

  const handleTextoChange = (chave: string, valor: string) => {
    setCamposTexto((prev) => {
      const next = { ...prev, [chave]: valor };
      if (chave === 'origemEncaminhamento' && valor !== 'Outro') {
        next.origemEncaminhamentoOutro = '';
      }
      return next;
    });
    setErrosCampos((prev) => {
      if (!prev[chave]) return prev;
      const next = { ...prev };
      delete next[chave];
      return next;
    });
  };

  const handleProfissionalChange = (chave: string, valor: string) => {
    setCamposProfissionais((prev) => ({ ...prev, [chave]: valor }));
    setErrosCampos((prev) => {
      if (!prev[chave]) return prev;
      const next = { ...prev };
      delete next[chave];
      return next;
    });
  };

  const validarLocal = (): boolean => {
    const novosErros: Record<string, string> = {};

    if (!camposProfissionais.idProfissionalResponsavel?.trim()) {
      novosErros.idProfissionalResponsavel = 'Preencha este campo.';
    }

    const obrigatoriosTexto = [
      'periodoLetivo',
      'datasAtendimentoAnamnese',
      'origemEncaminhamento',
      'motivoPrincipal',
      'deficienciaNecessidadeInformada',
      'docsComprobatoriosFlagQuais',
      'condicaoAssociadaFlagQuais',
      'medicacaoContinuaFlagQuais',
    ];

    obrigatoriosTexto.forEach((chave) => {
      if (!(camposTexto[chave] ?? '').trim()) {
        novosErros[chave] = 'Preencha este campo.';
      }
    });

    if (
      camposTexto.origemEncaminhamento === 'Outro' &&
      !(camposTexto.origemEncaminhamentoOutro ?? '').trim()
    ) {
      novosErros.origemEncaminhamentoOutro = 'Preencha este campo.';
    }

    CAMPOS_SIM_NAO.forEach((chave) => {
      const valor = camposTexto[chave] ?? '';
      if (valor.trim() && !validarSimComDescricao(valor)) {
        novosErros[chave] = 'Se informar Sim, descreva quais.';
      }
    });

    setErrosCampos(novosErros);
    if (Object.keys(novosErros).length > 0) {
      setMensagem('Corrija os campos destacados antes de salvar.');
      return false;
    }
    return true;
  };

  const handleSalvar = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (salvando || !estudoAtual?.editavel || recarregarNecessario) return;
    if (!validarLocal()) return;

    const diffCampos: Record<string, string | null> = {};
    const diffProfissionais: Record<string, number | null> = {};

    CAMPOS_TEXTO_ESTUDO_CASO.forEach((chave) => {
      const valorAtual = camposTexto[chave] ?? '';
      const valorOriginal = estudoAtual.campos[chave] ?? '';
      if (valorAtual !== valorOriginal) {
        diffCampos[chave] = valorAtual;
      }
    });

    CAMPOS_PROFISSIONAIS.forEach((chave) => {
      const valorStr = camposProfissionais[chave] ?? '';
      const id = valorStr ? Number(valorStr) : null;
      const original = estudoAtual.profissionais[chave] ?? null;
      if (id !== original) {
        diffProfissionais[chave] = id;
      }
    });

    if (
      Object.keys(diffCampos).length === 0 &&
      Object.keys(diffProfissionais).length === 0
    ) {
      setMensagem('Não há alterações para salvar.');
      return;
    }

    setSalvando(true);
    setErrosCampos({});

    try {
      const atualizado = await estudosCasoApi.atualizar(estudoAtual.idEstudoCaso, {
        campos: diffCampos,
        profissionais: diffProfissionais,
      });
      sincronizarEstado(atualizado);
      setRefreshKey((k) => k + 1);
      setMensagem('Estudo de caso atualizado com sucesso.');
    } catch (error) {
      if (error instanceof ApiError) {
        const precisaRecarregar =
          error.status === null ||
          error.status === 409 ||
          error.status === 404 ||
          error.status >= 500;
        setRecarregarNecessario(precisaRecarregar);
        if (error.campos) {
          setErrosCampos(error.campos);
        }
        setMensagem(
          (error.message || 'Não foi possível salvar as alterações.') +
            (precisaRecarregar ? ' Carregue o estudo novamente antes de reenviar.' : ''),
        );
      } else {
        setRecarregarNecessario(true);
        setMensagem(
          'Não foi possível confirmar a atualização. Os dados foram mantidos na tela. Carregue o estudo novamente para conferir o que foi salvo antes de reenviar.',
        );
      }
    } finally {
      setSalvando(false);
    }
  };

  const desabilitado = salvando || recarregarNecessario || !estudoAtual?.editavel;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            to="/estudantes"
            className="text-sm font-medium text-brand-700 hover:underline"
          >
            ← Consultar estudantes e histórico
          </Link>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            Estudos de caso
          </h1>
        </div>
        <Link
          to="/estudos-caso/novo"
          className="inline-flex h-10 items-center justify-center rounded-lg bg-brand-700 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-brand-800"
        >
          Abrir estudo de caso
        </Link>
      </div>

      <EstudosCasoTable
        modo="edicao"
        idSelecionado={estudoAtual?.idEstudoCaso}
        onSelecionarEstudo={handleSelecionarNaTabela}
        refreshKey={refreshKey}
      />

      <Card className="p-6">
        <h2 className="text-lg font-semibold text-slate-900">Editar estudo de caso</h2>

        <form
          onSubmit={handleConsultaSubmit}
          className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end"
        >
          <div className="sm:w-64">
            <Input
              id="id-estudo"
              type="number"
              min={1}
              step={1}
              required
              disabled={salvando || carregando}
              label="Número do estudo de caso"
              value={numeroBusca}
              onChange={(e) => setNumeroBusca(e.target.value)}
            />
          </div>
          <Button type="submit" disabled={salvando || carregando}>
            Carregar estudo
          </Button>
        </form>

        <p
          role="status"
          aria-live="polite"
          className="mt-4 rounded-lg bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700"
        >
          {mensagem}
        </p>

        {estudoAtual ? (
          <div className="mt-6 space-y-6">
            <section className="rounded-lg border border-slate-200 bg-slate-50/75 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Estudo de caso {estudoAtual.idEstudoCaso}
                  </h3>
                  <p className="text-sm text-slate-700">
                    {estudoAtual.nomeEstudante} — Matrícula {estudoAtual.matriculaEstudante}
                  </p>
                  <p className="mt-1 text-xs font-medium text-slate-600">
                    {estudoAtual.editavel
                      ? 'Em andamento — disponível para edição.'
                      : estudoAtual.motivoBloqueio}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
                  <Link
                    to={`/estudos-caso/${estudoAtual.idEstudoCaso}/documentos`}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-slate-700 hover:bg-slate-50"
                  >
                    Laudos e documentos
                  </Link>
                  <Link
                    to={`/estudos-caso/${estudoAtual.idEstudoCaso}/situacao`}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-slate-700 hover:bg-slate-50"
                  >
                    Arquivamento e trancamento
                  </Link>
                </div>
              </div>
            </section>

            <form onSubmit={handleSalvar} className="space-y-8" noValidate>
              <p className="text-xs text-slate-500">Campos com * são obrigatórios.</p>

              <fieldset disabled={desabilitado} className="space-y-8">
                <legend className="sr-only">Dados do estudo de caso</legend>

                {SECOES_ESTUDO_CASO.map((secao) => (
                  <section
                    key={secao.titulo}
                    className="space-y-4 border-t border-slate-200 pt-6"
                  >
                    <h3 className="text-base font-semibold text-slate-900">
                      {secao.titulo}
                    </h3>

                    <div className="space-y-4">
                      {secao.campos.map((campo) => {
                        if (
                          campo.conditionalOnOrigemOutro &&
                          camposTexto.origemEncaminhamento !== 'Outro'
                        ) {
                          return null;
                        }

                        const labelTexto = `${campo.label}${campo.required ? ' *' : ''}`;
                        const erro = errosCampos[campo.key];

                        if (campo.type === 'select-profissional') {
                          const valorAtual = camposProfissionais[campo.key] ?? '';
                          const idNum = valorAtual ? Number(valorAtual) : null;
                          const existeNaLista =
                            idNum == null ||
                            profissionais.some((p) => p.idProfissional === idNum);

                          return (
                            <div key={campo.key}>
                              <label
                                htmlFor={campo.key}
                                className="mb-1.5 block text-sm font-medium text-slate-700"
                              >
                                {labelTexto}
                              </label>
                              <select
                                id={campo.key}
                                required={campo.required}
                                value={valorAtual}
                                aria-invalid={Boolean(erro)}
                                onChange={(e) =>
                                  handleProfissionalChange(campo.key, e.target.value)
                                }
                                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20 disabled:bg-slate-50"
                              >
                                <option value="">
                                  {campo.key === 'idProfissionalResponsavel'
                                    ? 'Selecione'
                                    : 'Não informado'}
                                </option>
                                {profissionais.map((item) => (
                                  <option
                                    key={item.idProfissional}
                                    value={item.idProfissional}
                                  >
                                    {item.nomeProfissional} — {item.papelCargo}
                                  </option>
                                ))}
                                {!existeNaLista && idNum != null ? (
                                  <option value={idNum}>
                                    Profissional {idNum} (indisponível)
                                  </option>
                                ) : null}
                              </select>
                              {erro ? (
                                <small className="mt-1 block text-xs text-red-600">
                                  {erro}
                                </small>
                              ) : null}
                            </div>
                          );
                        }

                        if (campo.type === 'select-origem') {
                          return (
                            <div key={campo.key}>
                              <label
                                htmlFor={campo.key}
                                className="mb-1.5 block text-sm font-medium text-slate-700"
                              >
                                {labelTexto}
                              </label>
                              <select
                                id={campo.key}
                                required={campo.required}
                                value={camposTexto[campo.key] ?? ''}
                                aria-invalid={Boolean(erro)}
                                onChange={(e) =>
                                  handleTextoChange(campo.key, e.target.value)
                                }
                                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20 disabled:bg-slate-50"
                              >
                                <option value="">Selecione</option>
                                {ORIGENS_ENCAMINHAMENTO.map((origem) => (
                                  <option key={origem} value={origem}>
                                    {origem}
                                  </option>
                                ))}
                              </select>
                              {erro ? (
                                <small className="mt-1 block text-xs text-red-600">
                                  {erro}
                                </small>
                              ) : null}
                            </div>
                          );
                        }

                        if (campo.type === 'input') {
                          return (
                            <div key={campo.key}>
                              <Input
                                id={campo.key}
                                label={labelTexto}
                                required={campo.required}
                                maxLength={campo.maxLength}
                                value={camposTexto[campo.key] ?? ''}
                                error={erro}
                                onChange={(e) =>
                                  handleTextoChange(campo.key, e.target.value)
                                }
                              />
                            </div>
                          );
                        }

                        return (
                          <div key={campo.key}>
                            <label
                              htmlFor={campo.key}
                              className="mb-1.5 block text-sm font-medium text-slate-700"
                            >
                              {labelTexto}
                            </label>
                            <textarea
                              id={campo.key}
                              required={campo.required}
                              rows={3}
                              value={camposTexto[campo.key] ?? ''}
                              aria-invalid={Boolean(erro)}
                              onChange={(e) =>
                                handleTextoChange(campo.key, e.target.value)
                              }
                              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20 disabled:bg-slate-50"
                            />
                            {campo.hint ? (
                              <small className="mt-1 block text-xs text-slate-500">
                                {campo.hint}
                              </small>
                            ) : null}
                            {erro ? (
                              <small className="mt-1 block text-xs text-red-600">
                                {erro}
                              </small>
                            ) : null}
                          </div>
                        );
                      })}
                    </div>
                  </section>
                ))}
              </fieldset>

              {estudoAtual.editavel ? (
                <div className="pt-2">
                  <Button type="submit" disabled={desabilitado}>
                    {salvando ? 'Salvando…' : 'Salvar alterações'}
                  </Button>
                </div>
              ) : null}
            </form>
          </div>
        ) : null}
      </Card>
    </div>
  );
}
