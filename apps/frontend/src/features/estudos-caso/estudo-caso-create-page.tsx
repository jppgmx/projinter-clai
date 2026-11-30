import { useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { estudantesApi } from '@/features/estudantes/estudantes-api';
import type { ResumoEstudante } from '@/features/estudantes/types';
import { ApiError } from '@/shared/api/api-error';
import { Card } from '@/shared/components/card';
import {
  CAMPOS_SIM_NAO,
  ORIGENS_ENCAMINHAMENTO,
  validarSimComDescricao,
} from './campos-estudo-caso';
import { Button, Input } from './components/form-controls';
import { estudosCasoApi } from './estudos-caso-api';
import type {
  AberturaEstudoCasoPayload,
  EstudoCasoAberto,
  ProfissionalResponsavel,
} from './types';

interface FormState {
  matriculaEstudante: string;
  idProfissionalResponsavel: string;
  periodoLetivo: string;
  datasAtendimentoAnamnese: string;
  origemEncaminhamento: string;
  origemEncaminhamentoOutro: string;
  motivoPrincipal: string;
  demandaEstudante: string;
  demandaFamiliaResponsavel: string;
  demandaEquipeEscolar: string;
  deficienciaNecessidadeInformada: string;
  docsComprobatoriosFlagQuais: string;
  condicaoAssociadaFlagQuais: string;
  medicacaoContinuaFlagQuais: string;
}

const initialForm: FormState = {
  matriculaEstudante: '',
  idProfissionalResponsavel: '',
  periodoLetivo: '',
  datasAtendimentoAnamnese: '',
  origemEncaminhamento: '',
  origemEncaminhamentoOutro: '',
  motivoPrincipal: '',
  demandaEstudante: '',
  demandaFamiliaResponsavel: '',
  demandaEquipeEscolar: '',
  deficienciaNecessidadeInformada: '',
  docsComprobatoriosFlagQuais: '',
  condicaoAssociadaFlagQuais: '',
  medicacaoContinuaFlagQuais: '',
};

export function EstudoCasoCreatePage() {
  const [searchParams] = useSearchParams();
  const matriculaUrl = searchParams.get('matricula') ?? '';

  const [estudantes, setEstudantes] = useState<ResumoEstudante[]>([]);
  const [profissionais, setProfissionais] = useState<ProfissionalResponsavel[]>([]);
  const [carregandoOpcoes, setCarregandoOpcoes] = useState(true);
  const [erroOpcoes, setErroOpcoes] = useState(false);

  const [form, setForm] = useState<FormState>(initialForm);
  const [errosCampos, setErrosCampos] = useState<Record<string, string>>({});
  const [mensagem, setMensagem] = useState('Carregando opções…');
  const [salvando, setSalvando] = useState(false);
  const [estudoAberto, setEstudoAberto] = useState<EstudoCasoAberto | null>(null);

  const carregarOpcoes = async (signal?: AbortSignal) => {
    setCarregandoOpcoes(true);
    setErroOpcoes(false);
    setMensagem('Carregando opções…');

    try {
      const [listaEstudantes, listaProfissionais] = await Promise.all([
        estudantesApi.consultar(),
        estudosCasoApi.listarProfissionais(),
      ]);

      if (signal?.aborted) return;

      setEstudantes(listaEstudantes);
      setProfissionais(listaProfissionais);

      if (listaEstudantes.length === 0) {
        setMensagem('Não há estudantes cadastrados para abrir o estudo.');
        setErroOpcoes(true);
        return;
      }

      if (listaProfissionais.length === 0) {
        setMensagem(
          'Não há profissionais cadastrados. Solicite ao responsável o cadastro do profissional antes de abrir o estudo.',
        );
        setErroOpcoes(true);
        return;
      }

      const encontrada =
        matriculaUrl && listaEstudantes.some((item) => item.matricula === matriculaUrl);

      if (encontrada) {
        setForm((prev) => ({ ...prev, matriculaEstudante: matriculaUrl }));
      }

      if (matriculaUrl && !encontrada) {
        setMensagem('A matrícula indicada não foi encontrada. Selecione um estudante da lista.');
      } else {
        setMensagem('Preencha os dados da abertura.');
      }
    } catch (error) {
      if (signal?.aborted || (error instanceof DOMException && error.name === 'AbortError')) {
        return;
      }
      setErroOpcoes(true);
      if (error instanceof ApiError) {
        setMensagem(error.message);
      } else {
        setMensagem(
          'Não foi possível carregar estudantes e profissionais. Verifique a conexão e tente novamente.',
        );
      }
    } finally {
      if (!signal?.aborted) {
        setCarregandoOpcoes(false);
      }
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    void carregarOpcoes(controller.signal);
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFieldChange = (field: keyof FormState, value: string) => {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'origemEncaminhamento' && value !== 'Outro') {
        next.origemEncaminhamentoOutro = '';
      }
      return next;
    });

    setErrosCampos((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const validarLocal = (): boolean => {
    const novosErros: Record<string, string> = {};
    const obrigatorios: Array<keyof FormState> = [
      'matriculaEstudante',
      'idProfissionalResponsavel',
      'periodoLetivo',
      'datasAtendimentoAnamnese',
      'origemEncaminhamento',
      'motivoPrincipal',
      'deficienciaNecessidadeInformada',
      'docsComprobatoriosFlagQuais',
      'condicaoAssociadaFlagQuais',
      'medicacaoContinuaFlagQuais',
    ];

    obrigatorios.forEach((campo) => {
      if (!form[campo].trim()) {
        novosErros[campo] = 'Preencha este campo.';
      }
    });

    if (form.origemEncaminhamento === 'Outro' && !form.origemEncaminhamentoOutro.trim()) {
      novosErros.origemEncaminhamentoOutro = 'Preencha este campo.';
    }

    CAMPOS_SIM_NAO.forEach((campo) => {
      const valor = form[campo];
      if (valor.trim() && !validarSimComDescricao(valor)) {
        novosErros[campo] = 'Se informar Sim, descreva quais.';
      }
    });

    setErrosCampos(novosErros);
    if (Object.keys(novosErros).length > 0) {
      setMensagem('Confira os campos destacados antes de abrir o estudo.');
      return false;
    }
    return true;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (salvando || carregandoOpcoes || erroOpcoes) return;
    if (!validarLocal()) return;

    setSalvando(true);
    setErrosCampos({});

    const payload: AberturaEstudoCasoPayload = {
      matriculaEstudante: form.matriculaEstudante.trim(),
      idProfissionalResponsavel: Number(form.idProfissionalResponsavel),
      periodoLetivo: form.periodoLetivo.trim(),
      datasAtendimentoAnamnese: form.datasAtendimentoAnamnese.trim(),
      origemEncaminhamento: form.origemEncaminhamento.trim(),
      origemEncaminhamentoOutro:
        form.origemEncaminhamento === 'Outro'
          ? form.origemEncaminhamentoOutro.trim() || null
          : null,
      motivoPrincipal: form.motivoPrincipal.trim(),
      demandaEstudante: form.demandaEstudante.trim() || null,
      demandaFamiliaResponsavel: form.demandaFamiliaResponsavel.trim() || null,
      demandaEquipeEscolar: form.demandaEquipeEscolar.trim() || null,
      deficienciaNecessidadeInformada: form.deficienciaNecessidadeInformada.trim(),
      docsComprobatoriosFlagQuais: form.docsComprobatoriosFlagQuais.trim(),
      condicaoAssociadaFlagQuais: form.condicaoAssociadaFlagQuais.trim(),
      medicacaoContinuaFlagQuais: form.medicacaoContinuaFlagQuais.trim(),
    };

    try {
      const criado = await estudosCasoApi.abrir(payload);
      setEstudoAberto(criado);
      setMensagem(`Estudo de caso ${criado.idEstudoCaso} aberto com sucesso.`);
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.campos) {
          setErrosCampos(error.campos);
        }
        setMensagem(
          error.message || 'Não foi possível abrir o estudo. Confira os dados informados.',
        );
      } else {
        setMensagem(
          'Falha de conexão. Os dados foram mantidos. Consulte o histórico do estudante antes de reenviar, pois a abertura pode ter sido concluída.',
        );
      }
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/estudantes"
          className="text-sm font-medium text-brand-700 hover:underline"
        >
          ← Consultar estudantes
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
          Abrir estudo de caso
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Selecione um estudante e um profissional já cadastrados. Campos com * são obrigatórios.
        </p>
      </div>

      <Card className="p-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-slate-50 px-4 py-3">
          <p role="status" aria-live="polite" className="text-sm font-medium text-slate-700">
            {mensagem}
          </p>
          {erroOpcoes ? (
            <Button
              type="button"
              variant="secondary"
              onClick={() => void carregarOpcoes()}
            >
              Tentar carregar novamente
            </Button>
          ) : null}
        </div>

        {estudoAberto ? (
          <div className="space-y-4">
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
              <p className="font-semibold">
                Estudo de caso #{estudoAberto.idEstudoCaso} criado para a matrícula{' '}
                {estudoAberto.matriculaEstudante}.
              </p>
              <p className="mt-1">
                Período letivo: {estudoAberto.periodoLetivo} — Responsável:{' '}
                {estudoAberto.profissionalResponsavel}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to={`/estudantes/${encodeURIComponent(estudoAberto.matriculaEstudante)}`}
                className="inline-flex h-10 items-center justify-center rounded-lg bg-brand-700 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-brand-800"
              >
                Ver o histórico do estudante
              </Link>
              <Link
                to={`/estudos-caso/${estudoAberto.idEstudoCaso}`}
                className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Completar estudo de caso
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-8" noValidate>
            <fieldset
              disabled={carregandoOpcoes || erroOpcoes || salvando}
              className="space-y-4 border-t border-slate-200 pt-4"
            >
              <legend className="text-base font-semibold text-slate-900">
                Identificação do atendimento
              </legend>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="w-full">
                  <label
                    htmlFor="matriculaEstudante"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Estudante *
                  </label>
                  <select
                    id="matriculaEstudante"
                    name="matriculaEstudante"
                    required
                    value={form.matriculaEstudante}
                    aria-invalid={Boolean(errosCampos.matriculaEstudante)}
                    onChange={(e) => handleFieldChange('matriculaEstudante', e.target.value)}
                    className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20 disabled:bg-slate-50"
                  >
                    <option value="">
                      {carregandoOpcoes ? 'Carregando estudantes…' : 'Selecione um estudante'}
                    </option>
                    {estudantes.map((item) => (
                      <option key={item.matricula} value={item.matricula}>
                        {item.nomeEstudante} ({item.matricula})
                      </option>
                    ))}
                  </select>
                  {errosCampos.matriculaEstudante ? (
                    <small className="mt-1 block text-xs text-red-600">
                      {errosCampos.matriculaEstudante}
                    </small>
                  ) : null}
                </div>

                <div className="w-full">
                  <label
                    htmlFor="idProfissionalResponsavel"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Profissional responsável *
                  </label>
                  <select
                    id="idProfissionalResponsavel"
                    name="idProfissionalResponsavel"
                    required
                    value={form.idProfissionalResponsavel}
                    aria-invalid={Boolean(errosCampos.idProfissionalResponsavel)}
                    onChange={(e) =>
                      handleFieldChange('idProfissionalResponsavel', e.target.value)
                    }
                    className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20 disabled:bg-slate-50"
                  >
                    <option value="">
                      {carregandoOpcoes
                        ? 'Carregando profissionais…'
                        : 'Selecione o responsável'}
                    </option>
                    {profissionais.map((item) => (
                      <option key={item.idProfissional} value={item.idProfissional}>
                        {item.nomeProfissional} — {item.papelCargo}
                      </option>
                    ))}
                  </select>
                  {errosCampos.idProfissionalResponsavel ? (
                    <small className="mt-1 block text-xs text-red-600">
                      {errosCampos.idProfissionalResponsavel}
                    </small>
                  ) : null}
                </div>

                <div>
                  <Input
                    id="periodoLetivo"
                    name="periodoLetivo"
                    label="Período letivo *"
                    required
                    maxLength={20}
                    placeholder="2026.1"
                    value={form.periodoLetivo}
                    error={errosCampos.periodoLetivo}
                    onChange={(e) => handleFieldChange('periodoLetivo', e.target.value)}
                  />
                  <small className="mt-1 block text-xs text-slate-500">Ex.: 2026.1</small>
                </div>
              </div>

              <div>
                <label
                  htmlFor="datasAtendimentoAnamnese"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Datas de atendimento / anamnese *
                </label>
                <textarea
                  id="datasAtendimentoAnamnese"
                  name="datasAtendimentoAnamnese"
                  required
                  rows={3}
                  value={form.datasAtendimentoAnamnese}
                  aria-invalid={Boolean(errosCampos.datasAtendimentoAnamnese)}
                  onChange={(e) =>
                    handleFieldChange('datasAtendimentoAnamnese', e.target.value)
                  }
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
                />
                <small className="mt-1 block text-xs text-slate-500">Ex.: 18/10/2026</small>
                {errosCampos.datasAtendimentoAnamnese ? (
                  <small className="mt-1 block text-xs text-red-600">
                    {errosCampos.datasAtendimentoAnamnese}
                  </small>
                ) : null}
              </div>
            </fieldset>

            <fieldset
              disabled={carregandoOpcoes || erroOpcoes || salvando}
              className="space-y-4 border-t border-slate-200 pt-4"
            >
              <legend className="text-base font-semibold text-slate-900">
                Encaminhamento e demandas iniciais
              </legend>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="origemEncaminhamento"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Origem do encaminhamento *
                  </label>
                  <select
                    id="origemEncaminhamento"
                    name="origemEncaminhamento"
                    required
                    value={form.origemEncaminhamento}
                    aria-invalid={Boolean(errosCampos.origemEncaminhamento)}
                    onChange={(e) => handleFieldChange('origemEncaminhamento', e.target.value)}
                    className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
                  >
                    <option value="">Selecione a origem</option>
                    {ORIGENS_ENCAMINHAMENTO.map((origem) => (
                      <option key={origem} value={origem}>
                        {origem}
                      </option>
                    ))}
                  </select>
                  {errosCampos.origemEncaminhamento ? (
                    <small className="mt-1 block text-xs text-red-600">
                      {errosCampos.origemEncaminhamento}
                    </small>
                  ) : null}
                </div>

                {form.origemEncaminhamento === 'Outro' ? (
                  <div>
                    <Input
                      id="origemEncaminhamentoOutro"
                      name="origemEncaminhamentoOutro"
                      label="Descreva a outra origem *"
                      required
                      maxLength={150}
                      value={form.origemEncaminhamentoOutro}
                      error={errosCampos.origemEncaminhamentoOutro}
                      onChange={(e) =>
                        handleFieldChange('origemEncaminhamentoOutro', e.target.value)
                      }
                    />
                  </div>
                ) : null}
              </div>

              {(
                [
                  {
                    key: 'motivoPrincipal',
                    label: 'Motivo principal do encaminhamento *',
                    required: true,
                  },
                  {
                    key: 'demandaEstudante',
                    label: 'Demanda do estudante',
                    required: false,
                  },
                  {
                    key: 'demandaFamiliaResponsavel',
                    label: 'Demanda da família / responsável',
                    required: false,
                  },
                  {
                    key: 'demandaEquipeEscolar',
                    label: 'Demanda da equipe escolar',
                    required: false,
                  },
                ] as const
              ).map(({ key, label, required }) => (
                <div key={key}>
                  <label
                    htmlFor={key}
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    {label}
                  </label>
                  <textarea
                    id={key}
                    name={key}
                    required={required}
                    rows={3}
                    value={form[key]}
                    aria-invalid={Boolean(errosCampos[key])}
                    onChange={(e) => handleFieldChange(key, e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
                  />
                  {errosCampos[key] ? (
                    <small className="mt-1 block text-xs text-red-600">
                      {errosCampos[key]}
                    </small>
                  ) : null}
                </div>
              ))}
            </fieldset>

            <fieldset
              disabled={carregandoOpcoes || erroOpcoes || salvando}
              className="space-y-4 border-t border-slate-200 pt-4"
            >
              <legend className="text-base font-semibold text-slate-900">
                Informações iniciais da necessidade específica
              </legend>
              <p className="text-xs text-slate-500">
                Registre as informações conhecidas. Quando não houver informação, escreva “Não informado”.
              </p>

              {(
                [
                  {
                    key: 'deficienciaNecessidadeInformada',
                    label: 'Deficiência / necessidade informada *',
                    hint: undefined,
                  },
                  {
                    key: 'docsComprobatoriosFlagQuais',
                    label: 'Documentos comprobatórios informados *',
                    hint: 'Ex.: Não informado; Não; ou Sim: descrição dos documentos',
                  },
                  {
                    key: 'condicaoAssociadaFlagQuais',
                    label: 'Condição associada informada *',
                    hint: 'Ex.: Não informado; Não; ou Sim: descrição',
                  },
                  {
                    key: 'medicacaoContinuaFlagQuais',
                    label: 'Medicação contínua informada *',
                    hint: 'Ex.: Não informado; Não; ou Sim: descrição',
                  },
                ] as const
              ).map(({ key, label, hint }) => (
                <div key={key}>
                  <label
                    htmlFor={key}
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    {label}
                  </label>
                  <textarea
                    id={key}
                    name={key}
                    required
                    rows={3}
                    value={form[key]}
                    aria-invalid={Boolean(errosCampos[key])}
                    onChange={(e) => handleFieldChange(key, e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
                  />
                  {hint ? (
                    <small className="mt-1 block text-xs text-slate-500">{hint}</small>
                  ) : null}
                  {errosCampos[key] ? (
                    <small className="mt-1 block text-xs text-red-600">
                      {errosCampos[key]}
                    </small>
                  ) : null}
                </div>
              ))}
            </fieldset>

            <div className="flex items-center gap-3 pt-2">
              <Button
                type="submit"
                disabled={carregandoOpcoes || erroOpcoes || salvando}
              >
                {salvando ? 'Abrindo…' : 'Abrir estudo de caso'}
              </Button>
            </div>
          </form>
        )}
      </Card>
    </div>
  );
}
