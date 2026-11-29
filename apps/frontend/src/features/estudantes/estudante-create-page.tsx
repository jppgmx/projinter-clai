import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ApiError } from '@/shared/api/api-error'
import { Card } from '@/shared/components/card'
import { StateMessage } from '@/shared/components/state-message'
import { estudantesApi } from './estudantes-api'

interface FormFields {
  matricula: string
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

const initialForm: FormFields = {
  matricula: '',
  nomeEstudante: '',
  idCurso: '',
  turma: '',
  periodoIngresso: '',
  dataNascimentoIdade: '',
  telefoneEstudante: '',
  emailEstudante: '',
  nomeResponsavel: '',
  grauParentesco: '',
  telefoneResponsavel: '',
  emailResponsavel: '',
}

export function EstudanteCreatePage() {
  const queryClient = useQueryClient()
  const [form, setForm] = useState<FormFields>(initialForm)
  const [camposErro, setCamposErro] = useState<Record<string, string>>({})
  const [mensagem, setMensagem] = useState<{ texto: string; tipo: 'sucesso' | 'erro' } | null>(null)
  const [salvando, setSalvando] = useState(false)

  const cursos = useQuery({
    queryKey: ['cursos'],
    queryFn: () => estudantesApi.listarCursos(),
  })

  function atualizarCampo(nome: keyof FormFields, valor: string) {
    setForm((atual) => ({ ...atual, [nome]: valor }))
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
    if (salvando || !cursos.data?.length) return
    setSalvando(true)
    setCamposErro({})
    setMensagem(null)

    try {
      await estudantesApi.registrar({
        matricula: form.matricula.trim() || null,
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
      await queryClient.invalidateQueries({ queryKey: ['estudantes'] })
      await queryClient.invalidateQueries({ queryKey: ['dashboard'] })
      setForm(initialForm)
      setMensagem({ texto: 'Estudante registrado com sucesso.', tipo: 'sucesso' })
    } catch (error) {
      if (error instanceof ApiError) {
        const normalizados: Record<string, string> = {}
        Object.entries(error.campos ?? {}).forEach(([chave, texto]) => {
          const destino = chave.startsWith('curso') ? 'curso' : chave
          normalizados[destino] = texto
        })
        setCamposErro(normalizados)
        setMensagem({
          texto: error.message || 'Não foi possível registrar o estudante. Tente novamente.',
          tipo: 'erro',
        })
      } else {
        setMensagem({
          texto:
            'Falha de conexão. Os dados foram mantidos. Tente novamente; se o cadastro já tiver sido salvo, a matrícula será indicada como duplicada.',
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
            Registro de estudantes
          </p>
          <h1 className="text-2xl font-bold text-gray-900">Registrar estudante</h1>
          <p className="mt-1 text-sm text-gray-600">
            Preencha os dados cadastrais do estudante. Campos com * são obrigatórios.
          </p>
        </div>
        <Link to="/estudantes" className="text-sm font-medium text-indigo-700 hover:underline">
          ← Consultar estudantes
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
        {cursos.isPending ? (
          <StateMessage kind="loading" message="Carregando cursos…" />
        ) : cursos.isError ? (
          <div className="space-y-3">
            <StateMessage
              kind="error"
              message="Não foi possível carregar os cursos. Verifique a conexão e tente novamente."
            />
            <button
              type="button"
              onClick={() => void cursos.refetch()}
              className="text-sm font-medium text-indigo-700 underline"
            >
              Tentar carregar cursos novamente
            </button>
          </div>
        ) : cursos.data.length === 0 ? (
          <StateMessage
            kind="empty"
            message="Não há cursos disponíveis. Solicite o cadastro de um curso para continuar."
          />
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
                    maxLength={30}
                    required
                    value={form.matricula}
                    onChange={(e) => atualizarCampo('matricula', e.target.value)}
                    aria-invalid={Boolean(camposErro.matricula)}
                    aria-describedby={camposErro.matricula ? 'erro-matricula' : undefined}
                    className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900"
                  />
                  {camposErro.matricula && (
                    <small id="erro-matricula" className="mt-1 block text-xs text-red-700">
                      {camposErro.matricula}
                    </small>
                  )}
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
                      camposErro.periodoIngresso
                        ? 'erro-periodoIngresso ajuda-periodoIngresso'
                        : 'ajuda-periodoIngresso'
                    }
                    className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900"
                  />
                  <small id="ajuda-periodoIngresso" className="mt-1 block text-xs text-gray-500">
                    Ex.: 2026.1
                  </small>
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
                      camposErro.dataNascimentoIdade
                        ? 'erro-dataNascimentoIdade ajuda-dataNascimentoIdade'
                        : 'ajuda-dataNascimentoIdade'
                    }
                    className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-900"
                  />
                  <small id="ajuda-dataNascimentoIdade" className="mt-1 block text-xs text-gray-500">
                    Ex.: 15/04/2005 (21 anos), conforme o cadastro institucional.
                  </small>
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

            <div>
              <button
                type="submit"
                disabled={salvando}
                className="rounded-md bg-indigo-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800 disabled:opacity-60"
              >
                {salvando ? 'Registrando…' : 'Registrar estudante'}
              </button>
            </div>
          </form>
        )}
      </Card>
    </div>
  )
}
