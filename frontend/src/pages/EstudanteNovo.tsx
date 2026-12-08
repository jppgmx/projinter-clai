import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Card } from '@/components/card'
import { StateMessage } from '@/components/state-message'
import { botaoPrimario, linkVoltar, campoAdmin } from '@/styles/admin'
import { criarEstudante, listarCursos } from '@/utils/estudantes'

const campos = [
  { nome: 'matricula', label: 'Matrícula', max: 30 },
  { nome: 'nomeEstudante', label: 'Nome completo', max: 150 },
  { nome: 'turma', label: 'Turma', max: 50 },
  { nome: 'periodoIngresso', label: 'Período de ingresso (ex.: 2026.1)', max: 20 },
  { nome: 'dataNascimentoIdade', label: 'Data de nascimento / idade', max: 60 },
] as const

type Campo = (typeof campos)[number]['nome']
type Form = Record<Campo | 'idCurso', string>
type Erros = Partial<Record<Campo | 'idCurso', string>>
type Elemento = HTMLInputElement | HTMLSelectElement

const vazio: Form = { matricula: '', nomeEstudante: '', idCurso: '', turma: '', periodoIngresso: '', dataNascimentoIdade: '' }

export function EstudanteNovo() {
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [form, setForm] = useState<Form>(vazio)
  const [erros, setErros] = useState<Erros>({})
  const elementos = useRef<Partial<Record<keyof Form, Elemento | null>>>({})
  const cursos = useQuery({ queryKey: ['cursos'], queryFn: listarCursos })
  const criar = useMutation({
    mutationFn: criarEstudante,
    onSuccess: (novo) => {
      void qc.invalidateQueries({ queryKey: ['estudantes'] })
      void navigate(`/estudantes/${encodeURIComponent(novo.matricula)}`)
    },
  })

  function validar(): Erros {
    const encontrados: Erros = {}
    for (const { nome } of campos) {
      if (!form[nome].trim()) encontrados[nome] = 'Campo obrigatório.'
    }
    if (!form.idCurso) encontrados.idCurso = 'Selecione um curso.'
    return encontrados
  }

  function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const encontrados = validar()
    setErros(encontrados)
    const primeiro = (Object.keys(encontrados) as (keyof Form)[])[0]
    if (primeiro) {
      elementos.current[primeiro]?.focus()
      return
    }
    criar.mutate({ ...form, idCurso: Number(form.idCurso) })
  }

  return (
    <div className="space-y-4">
      <div>
        <Link to="/estudantes" className={linkVoltar}>← Voltar aos estudantes</Link>
        <h1 className="text-2xl font-bold text-admin-texto">Novo estudante</h1>
      </div>

      <Card variant="admin" className="p-4">
        {cursos.isPending ? (
          <StateMessage kind="loading" />
        ) : cursos.isError ? (
          <StateMessage kind="error" message={cursos.error.message} />
        ) : (
          <form onSubmit={enviar} noValidate className="grid gap-4 sm:grid-cols-2">
            {campos.map(({ nome, label, max }) => (
              <div key={nome} className="min-w-0">
                <label htmlFor={nome} className="block text-xs font-medium">{label}</label>
                <input
                  id={nome}
                  ref={(el) => {
                    elementos.current[nome] = el
                  }}
                  maxLength={max}
                  required
                  aria-required="true"
                  aria-invalid={Boolean(erros[nome])}
                  aria-describedby={erros[nome] ? `${nome}-erro` : undefined}
                  value={form[nome]}
                  onChange={(e) => setForm((f) => ({ ...f, [nome]: e.target.value }))}
                  className={`${campoAdmin} mt-1`}
                />
                {erros[nome] && (
                  <small id={`${nome}-erro`} className="mt-1 block text-xs text-red-700">{erros[nome]}</small>
                )}
              </div>
            ))}

            <div className="min-w-0">
              <label htmlFor="idCurso" className="block text-xs font-medium">Curso</label>
              <select
                id="idCurso"
                ref={(el) => {
                  elementos.current.idCurso = el
                }}
                required
                aria-required="true"
                aria-invalid={Boolean(erros.idCurso)}
                aria-describedby={erros.idCurso ? 'idCurso-erro' : undefined}
                value={form.idCurso}
                onChange={(e) => setForm((f) => ({ ...f, idCurso: e.target.value }))}
                className={`${campoAdmin} mt-1`}
              >
                <option value="">Selecione</option>
                {cursos.data.map((c) => (
                  <option key={c.idCurso} value={c.idCurso}>{c.nomeCurso}</option>
                ))}
              </select>
              {erros.idCurso && (
                <small id="idCurso-erro" className="mt-1 block text-xs text-red-700">{erros.idCurso}</small>
              )}
            </div>

            {criar.isError && (
              <div className="sm:col-span-2">
                <StateMessage kind="error" compact message={criar.error.message} />
              </div>
            )}

            <div className="sm:col-span-2">
              <button type="submit" disabled={criar.isPending} className={botaoPrimario}>
                {criar.isPending ? 'Salvando…' : 'Cadastrar estudante'}
              </button>
            </div>
          </form>
        )}
      </Card>
    </div>
  )
}
