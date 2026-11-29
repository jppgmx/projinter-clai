import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ApiError } from '@/shared/api/api-error'
import { Card } from '@/shared/components/card'
import { StateMessage } from '@/shared/components/state-message'
import { estudantesApi } from './estudantes-api'

interface FormFields {
  nomeEstudante: string
  idCurso: string
  turma: string
  periodoIngresso: string
  dataNascimentoIdade: string
  telefoneEstudante: string
  emailEstudante: string
  nomeResponsavel: string
  grauParentesco: string
  telefoneResponsavel: string
  emailResponsavel: string
}

export function EstudanteEditPage() {
  const { matricula = '' } = useParams<{ matricula: string }>()
  const queryClient = useQueryClient()
  const [edicoes, setEdicoes] = useState<Partial<FormFields>>({})
  const [camposErro, setCamposErro] = useState<Record<string, string>>({})
  const [mensagem, setMensagem] = useState<{ texto: string; tipo: 'sucesso' | 'erro' } | null>(null)
  const [salvando, setSalvando] = useState(false)
  const [exigeRecarga, setExigeRecarga] = useState(false)

  const cursos = useQuery({
    queryKey: ['cursos'],
    queryFn: () => estudantesApi.listarCursos(),
  })

  const estudante = useQuery({
    queryKey: ['estudante', matricula],
    queryFn: () => estudantesApi.detalhar(matricula),
    enabled: Boolean(matricula.trim()),
  })

  const form: FormFields | null = estudante.data
    ? {
        nomeEstudante: edicoes.nomeEstudante ?? estudante.data.nomeEstudante ?? '',
        idCurso: edicoes.idCurso ?? String(estudante.data.curso?.idCurso ?? ''),
        turma: edicoes.turma ?? estudante.data.turma ?? '',
        periodoIngresso: edicoes.periodoIngresso ?? estudante.data.periodoIngresso ?? '',
        dataNascimentoIdade:
          edicoes.dataNascimentoIdade ?? estudante.data.dataNascimentoIdade ?? '',
        telefoneEstudante: edicoes.telefoneEstudante ?? estudante.data.telefoneEstudante ?? '',
        emailEstudante: edicoes.emailEstudante ?? estudante.data.emailEstudante ?? '',
        nomeResponsavel: edicoes.nomeResponsavel ?? estudante.data.nomeResponsavel ?? '',
        grauParentesco: edicoes.grauParentesco ?? estudante.data.grauParentesco ?? '',
        telefoneResponsavel:
          edicoes.telefoneResponsavel ?? estudante.data.telefoneResponsavel ?? '',
        emailResponsavel: edicoes.emailResponsavel ?? estudante.data.emailResponsavel ?? '',
      }
    : null

  function atualizarCampo(nome: keyof FormFields, valor: string) {
    setEdicoes((atual) => ({ ...atual, [nome]: valor }))
    setCamposErro((atual) => {
      if (!atual[nome] && !(nome === 'idCurso' && atual.curso)) return atual
      const copia = { ...atual }
      delete copia[nome]
      if (nome === 'idCurso') delete copia.curso
      return copia
    })
  }

  async function aoSubmeter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!form || salvando || exigeRecarga) return
    setSalvando(true)
    setCamposErro({})
    setMensagem(null)

    try {
      await estudantesApi.atualizar(matricula, {
        matricula,
        nomeEstudante: form.nomeEstudante.trim() || null,
        curso: { idCurso: Number(form.idCurso) },
        turma: form.turma.trim() || null,
        periodoIngresso: form.periodoIngresso.trim() || null,
        dataNascimentoIdade: form.dataNascimentoIdade.trim() || null,
        telefoneEstudante: form.telefoneEstudante.trim() || null,
        emailEstudante: form.emailEstudante.trim() || null,
        nomeResponsavel: form.nomeResponsavel.trim() || null,
        grauParentesco: form.grauParentesco.trim() || null,
        telefoneResponsavel: form.telefoneResponsavel.trim() || null,
        emailResponsavel: form.emailResponsavel.trim() || null,
      })
      await queryClient.invalidateQueries({ queryKey: ['estudante', matricula] })
      await queryClient.invalidateQueries({ queryKey: ['estudantes'] })
      setEdicoes({})
      setMensagem({
        texto: 'Cadastro atualizado com sucesso. A matrícula e o histórico foram preservados.',
        tipo: 'sucesso',
      })
    } catch (error) {
      if (error instanceof ApiError) {
        const normalizados: Record<string, string> = {}
        Object.entries(error.campos ?? {}).forEach(([chave, texto]) => {
          const destino = chave.startsWith('curso') ? 'curso' : chave
          normalizados[destino] = texto
        })
        setCamposErro(normalizados)
        if (
          error.status === null ||
          error.status === 0 ||
          error.status === 404 ||
          error.status === 409 ||
          error.status >= 500
        ) {
          setExigeRecarga(true)
        }
        setMensagem({
          texto: error.message || 'Não foi possível atualizar o cadastro.',
          tipo: 'erro',
        })
      } else {
        setExigeRecarga(true)
        setMensagem({
          texto: 'Não foi possível confirmar o salvamento. Recarregue o cadastro antes de reenviar.',
          tipo: 'erro',
        })
      }
    } finally {
      setSalvando(false)
    }
  }

  const erroCurso = camposErro.curso || camposErro.idCurso

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-wider text-indigo-700 uppercase">
            Dados do estudante
          </p>
          <h1 className="text-2xl font-bold text-gray-900">Atualizar estudante</h1>
          <p className="mt-1 text-sm text-gray-600">
            A matrícula é preservada; altere os demais campos e salve.
          </p>
        </div>
        <Link
          to={`/estudantes/${encodeURIComponent(matricula)}`}
          className="text-sm font-medium text-indigo-700 hover:underline"
        >
          ← Voltar aos detalhes
        </Link>
      </div>

      {mensagem && (
        <div
          role={mensagem.tipo === 'erro' ? 'alert' : 'status'}
          aria-live="polite"
          className={`rounded-md border px-4 py-3 text-sm ${
            mensagem.tipo === 'sucesso'
              ? 'border-green-300 bg-green-50 text-green-900'
              : 'border-red-300 bg-red-50 text-red-900'
          }`}
        >
          {mensagem.texto}
        </div>
      )}

      <Card className="p-6">
        {cursos.isPending || estudante.isPending ? (
          <StateMessage kind="loading" message="Carregando dados do estudante…" />
        ) : cursos.isError || estudante.isError || !form ? (
          <div className="space-y-3">
            <StateMessage
              kind="error"
              message={
                estudante.error instanceof ApiError && estudante.error.status === 404
                  ? 'Estudante não encontrado.'
                  : 'Não foi possível carregar o estudante e os cursos.'
              }
            />
            <button
              type="button"
              onClick={() => {
                void cursos.refetch()
                void estudante.refetch()
              }}
              className="text-sm font-medium text-indigo-700 underline"
            >
              Tentar carregar novamente
            </button>
          </div>
        ) : (
          <form onSubmit={aoSubmeter} noValidate className="space-y-6">
            <fieldset className="space-y-4">
              <legend className="text-base font-semibold text-gray-900">
                Dados acadêmicos e pessoais
              </legend>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="matricula" className="block text-sm font-medium text-gray-800">
                    Matrícula *
                  </label>
                  <input
                    id="matricula"
                    name="matricula"
                    type="text"
                    readOnly
                    value={matricula}
                    className="mt-1 w-full rounded-md border border-gray-300 bg-gray-100 px-3 py-2 text-sm text-gray-700"
                  />
                </div>

                <div>
                  <label htmlFor="nomeEstudante" className="block text-sm font-medium text-gray-800">
                    Nome completo *
                  </label>
                  <input
                    id="nomeEstudante"
                    name="nomeEstudante"
                    type="text"
                    maxLength={150}
                    required
                    value={form.nomeEstudante}
                    onChange={(e) => atualizarCampo('nomeEstudante', e.target.value)}
                    aria-invalid={Boolean(camposErro.nomeEstudante)}
                    aria-describedby={camposErro.nomeEstudante ? 'erro-nomeEstudante' : undefined}
                    className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900"
                  />
                  {camposErro.nomeEstudante && (
                    <small id="erro-nomeEstudante" className="mt-1 block text-xs text-red-700">
                      {camposErro.nomeEstudante}
                    </small>
                  )}
                </div>

                <div>
                  <label htmlFor="curso" className="block text-sm font-medium text-gray-800">
                    Curso *
                  </label>
                  <select
                    id="curso"
                    name="curso"
                    required
                    value={form.idCurso}
                    onChange={(e) => atualizarCampo('idCurso', e.target.value)}
                    aria-invalid={Boolean(erroCurso)}
                    aria-describedby={erroCurso ? 'erro-curso' : undefined}
                    className="mt-1 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900"
                  >
                    <option value="">Selecione um curso</option>
                    {cursos.data.map((c) => (
                      <option key={c.idCurso} value={c.idCurso}>
                        {c.nomeCurso}
                      </option>
                    ))}
                  </select>
                  {erroCurso && (
                    <small id="erro-curso" className="mt-1 block text-xs text-red-700">
                      {erroCurso}
                    </small>
                  )}
                </div>

                <div>
                  <label htmlFor="turma" className="block text-sm font-medium text-gray-800">
                    Turma *
                  </label>
                  <input
                    id="turma"
                    name="turma"
                    type="text"
                    maxLength={50}
                    required
                    value={form.turma}
                    onChange={(e) => atualizarCampo('turma', e.target.value)}
                    aria-invalid={Boolean(camposErro.turma)}
                    aria-describedby={camposErro.turma ? 'erro-turma' : undefined}
                    className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900"
                  />
                  {camposErro.turma && (
                    <small id="erro-turma" className="mt-1 block text-xs text-red-700">
                      {camposErro.turma}
                    </small>
                  )}
                </div>

                <div>
                  <label htmlFor="periodoIngresso" className="block text-sm font-medium text-gray-800">
                    Período de ingresso *
                  </label>
                  <input
                    id="periodoIngresso"
                    name="periodoIngresso"
                    type="text"
                    maxLength={20}
                    required
                    value={form.periodoIngresso}
                    onChange={(e) => atualizarCampo('periodoIngresso', e.target.value)}
                    aria-invalid={Boolean(camposErro.periodoIngresso)}
                    aria-describedby={
                      camposErro.periodoIngresso ? 'erro-periodoIngresso' : undefined
                    }
                    className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900"
                  />
                  {camposErro.periodoIngresso && (
                    <small id="erro-periodoIngresso" className="mt-1 block text-xs text-red-700">
                      {camposErro.periodoIngresso}
                    </small>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="dataNascimentoIdade"
                    className="block text-sm font-medium text-gray-800"
                  >
                    Data de nascimento / idade *
                  </label>
                  <input
                    id="dataNascimentoIdade"
                    name="dataNascimentoIdade"
                    type="text"
                    maxLength={60}
                    required
                    value={form.dataNascimentoIdade}
                    onChange={(e) => atualizarCampo('dataNascimentoIdade', e.target.value)}
                    aria-invalid={Boolean(camposErro.dataNascimentoIdade)}
                    aria-describedby={
                      camposErro.dataNascimentoIdade ? 'erro-dataNascimentoIdade' : undefined
                    }
                    className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900"
                  />
                  {camposErro.dataNascimentoIdade && (
                    <small id="erro-dataNascimentoIdade" className="mt-1 block text-xs text-red-700">
                      {camposErro.dataNascimentoIdade}
                    </small>
                  )}
                </div>
              </div>
            </fieldset>

            <fieldset className="space-y-4 border-t border-gray-200 pt-4">
              <legend className="text-base font-semibold text-gray-900">Contato do estudante</legend>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="telefoneEstudante"
                    className="block text-sm font-medium text-gray-800"
                  >
                    Telefone do estudante
                  </label>
                  <input
                    id="telefoneEstudante"
                    name="telefoneEstudante"
                    type="tel"
                    maxLength={30}
                    value={form.telefoneEstudante}
                    onChange={(e) => atualizarCampo('telefoneEstudante', e.target.value)}
                    aria-invalid={Boolean(camposErro.telefoneEstudante)}
                    aria-describedby={
                      camposErro.telefoneEstudante ? 'erro-telefoneEstudante' : undefined
                    }
                    className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900"
                  />
                  {camposErro.telefoneEstudante && (
                    <small id="erro-telefoneEstudante" className="mt-1 block text-xs text-red-700">
                      {camposErro.telefoneEstudante}
                    </small>
                  )}
                </div>

                <div>
                  <label htmlFor="emailEstudante" className="block text-sm font-medium text-gray-800">
                    E-mail do estudante
                  </label>
                  <input
                    id="emailEstudante"
                    name="emailEstudante"
                    type="email"
                    maxLength={150}
                    value={form.emailEstudante}
                    onChange={(e) => atualizarCampo('emailEstudante', e.target.value)}
                    aria-invalid={Boolean(camposErro.emailEstudante)}
                    aria-describedby={camposErro.emailEstudante ? 'erro-emailEstudante' : undefined}
                    className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900"
                  />
                  {camposErro.emailEstudante && (
                    <small id="erro-emailEstudante" className="mt-1 block text-xs text-red-700">
                      {camposErro.emailEstudante}
                    </small>
                  )}
                </div>
              </div>
            </fieldset>

            <fieldset className="space-y-4 border-t border-gray-200 pt-4">
              <legend className="text-base font-semibold text-gray-900">
                Responsável <span className="text-xs font-normal text-gray-500">(opcional)</span>
              </legend>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="nomeResponsavel" className="block text-sm font-medium text-gray-800">
                    Nome do responsável
                  </label>
                  <input
                    id="nomeResponsavel"
                    name="nomeResponsavel"
                    type="text"
                    maxLength={150}
                    value={form.nomeResponsavel}
                    onChange={(e) => atualizarCampo('nomeResponsavel', e.target.value)}
                    aria-invalid={Boolean(camposErro.nomeResponsavel)}
                    aria-describedby={camposErro.nomeResponsavel ? 'erro-nomeResponsavel' : undefined}
                    className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900"
                  />
                  {camposErro.nomeResponsavel && (
                    <small id="erro-nomeResponsavel" className="mt-1 block text-xs text-red-700">
                      {camposErro.nomeResponsavel}
                    </small>
                  )}
                </div>

                <div>
                  <label htmlFor="grauParentesco" className="block text-sm font-medium text-gray-800">
                    Grau de parentesco
                  </label>
                  <input
                    id="grauParentesco"
                    name="grauParentesco"
                    type="text"
                    maxLength={60}
                    value={form.grauParentesco}
                    onChange={(e) => atualizarCampo('grauParentesco', e.target.value)}
                    aria-invalid={Boolean(camposErro.grauParentesco)}
                    aria-describedby={camposErro.grauParentesco ? 'erro-grauParentesco' : undefined}
                    className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900"
                  />
                  {camposErro.grauParentesco && (
                    <small id="erro-grauParentesco" className="mt-1 block text-xs text-red-700">
                      {camposErro.grauParentesco}
                    </small>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="telefoneResponsavel"
                    className="block text-sm font-medium text-gray-800"
                  >
                    Telefone do responsável
                  </label>
                  <input
                    id="telefoneResponsavel"
                    name="telefoneResponsavel"
                    type="tel"
                    maxLength={30}
                    value={form.telefoneResponsavel}
                    onChange={(e) => atualizarCampo('telefoneResponsavel', e.target.value)}
                    aria-invalid={Boolean(camposErro.telefoneResponsavel)}
                    aria-describedby={
                      camposErro.telefoneResponsavel ? 'erro-telefoneResponsavel' : undefined
                    }
                    className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900"
                  />
                  {camposErro.telefoneResponsavel && (
                    <small id="erro-telefoneResponsavel" className="mt-1 block text-xs text-red-700">
                      {camposErro.telefoneResponsavel}
                    </small>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="emailResponsavel"
                    className="block text-sm font-medium text-gray-800"
                  >
                    E-mail do responsável
                  </label>
                  <input
                    id="emailResponsavel"
                    name="emailResponsavel"
                    type="email"
                    maxLength={150}
                    value={form.emailResponsavel}
                    onChange={(e) => atualizarCampo('emailResponsavel', e.target.value)}
                    aria-invalid={Boolean(camposErro.emailResponsavel)}
                    aria-describedby={
                      camposErro.emailResponsavel ? 'erro-emailResponsavel' : undefined
                    }
                    className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900"
                  />
                  {camposErro.emailResponsavel && (
                    <small id="erro-emailResponsavel" className="mt-1 block text-xs text-red-700">
                      {camposErro.emailResponsavel}
                    </small>
                  )}
                </div>
              </div>
            </fieldset>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={salvando || exigeRecarga}
                className="rounded-md bg-indigo-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800 disabled:opacity-60"
              >
                {salvando ? 'Salvando…' : 'Atualizar estudante'}
              </button>
              {exigeRecarga && (
                <button
                  type="button"
                  onClick={() => {
                    setEdicoes({})
                    setExigeRecarga(false)
                    void cursos.refetch()
                    void estudante.refetch()
                  }}
                  className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Recarregar dados
                </button>
              )}
            </div>
          </form>
        )}
      </Card>
    </div>
  )
}
