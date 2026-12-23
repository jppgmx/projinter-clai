import { FileText, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card } from '@/shared/components/card'
import { StateMessage } from '@/shared/components/state-message'
import { QuickShortcuts } from './components/quick-shortcuts'
import { useDashboard } from './dashboard-api'

const labels: Record<string, string> = {
  EM_ANDAMENTO: 'Em andamento',
  ARQUIVADO: 'Arquivado',
  TRANCADO: 'Trancado',
  FINALIZADO: 'Finalizado',
}

export function DashboardPage() {
  const { students, studies } = useDashboard()
  return (
    <div className="@container grid gap-3">
      <h1 className="sr-only">Início</h1>
      <div className="grid gap-3 @4xl:grid-cols-[1.6fr_1fr]">
        <QuickShortcuts />
        <Card aria-labelledby="resumo-titulo" className="min-w-0 p-3 sm:p-4">
          <h2 id="resumo-titulo" className="text-lg font-semibold text-neutral-950">
            Visão geral
          </h2>
          <div className="mt-2 grid gap-2 @lg:grid-cols-2 @4xl:grid-cols-1">
            <Link
              to="/estudantes"
              className="flex min-w-0 items-center gap-3 rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 hover:border-neutral-400 hover:bg-white"
            >
              <Users className="size-10 shrink-0 rounded-lg bg-indigo-50 p-2.5 text-indigo-700" aria-hidden="true" />
              <div>
                <span className="text-3xl leading-none font-semibold tabular-nums text-neutral-950">
                  {students.isSuccess ? students.data.length : '—'}
                </span>
                <span className="mt-1 block text-sm text-neutral-700">Estudantes cadastrados</span>
              </div>
            </Link>
            <Link
              to="/estudos-caso"
              className="flex min-w-0 items-center gap-3 rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 hover:border-neutral-400 hover:bg-white"
            >
              <FileText className="size-10 shrink-0 rounded-lg bg-indigo-50 p-2.5 text-indigo-700" aria-hidden="true" />
              <div>
                <span className="text-3xl leading-none font-semibold tabular-nums text-neutral-950">
                  {studies.isSuccess ? studies.data.length : '—'}
                </span>
                <span className="mt-1 block text-sm text-neutral-700">Estudos de caso</span>
              </div>
            </Link>
          </div>
        </Card>
      </div>
      <div className="grid items-start gap-3 @3xl:grid-cols-2">
        <Card aria-labelledby="estudantes-titulo" className="min-w-0 p-3 sm:p-4">
          <div className="mb-1 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-neutral-200 pb-2">
            <h2 id="estudantes-titulo" className="text-lg font-semibold text-neutral-950">
              Estudantes cadastrados
            </h2>
            <Link to="/estudantes" className="rounded-sm text-sm font-medium text-indigo-700 hover:underline">
              Ver todos ›
            </Link>
          </div>
          {students.isPending ? (
            <StateMessage kind="loading" />
          ) : students.isError ? (
            <>
              <StateMessage
                kind="error"
                message="Não foi possível consultar estudantes. Confira o backend na porta 8080."
              />
              <button
                onClick={() => void students.refetch()}
                type="button"
                className="mt-2 rounded-sm text-sm font-medium text-indigo-700 underline underline-offset-2"
              >
                Tentar novamente
              </button>
            </>
          ) : !students.data.length ? (
            <StateMessage kind="empty" message="Nenhum estudante cadastrado." />
          ) : (
            <ul className="divide-y divide-neutral-200">
              {students.data.slice(0, 4).map((student) => (
                <li key={student.matricula} className="py-2 last:pb-0">
                  <Link
                    className="rounded-sm text-base font-semibold wrap-anywhere text-neutral-950 hover:text-indigo-700 hover:underline"
                    to={`/estudantes/${encodeURIComponent(student.matricula)}`}
                  >
                    {student.nomeEstudante}
                  </Link>
                  <p className="text-sm wrap-anywhere text-neutral-700">
                    {student.curso?.nomeCurso} · {student.matricula}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card aria-labelledby="estudos-titulo" className="min-w-0 p-3 sm:p-4">
          <div className="mb-1 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-neutral-200 pb-2">
            <h2 id="estudos-titulo" className="text-lg font-semibold text-neutral-950">
              Estudos de caso recentes
            </h2>
            <Link to="/estudos-caso" className="rounded-sm text-sm font-medium text-indigo-700 hover:underline">
              Ver todos ›
            </Link>
          </div>
          {studies.isPending ? (
            <StateMessage kind="loading" />
          ) : studies.isError ? (
            <>
              <StateMessage
                kind="error"
                message="Não foi possível consultar estudos de caso. Confira o backend na porta 8080."
              />
              <button
                onClick={() => void studies.refetch()}
                type="button"
                className="mt-2 rounded-sm text-sm font-medium text-indigo-700 underline underline-offset-2"
              >
                Tentar novamente
              </button>
            </>
          ) : !studies.data.length ? (
            <StateMessage kind="empty" message="Nenhum estudo de caso cadastrado." />
          ) : (
            <ul className="divide-y divide-neutral-200">
              {studies.data.slice(0, 4).map((study) => (
                <li key={study.idEstudoCaso} className="py-2 last:pb-0">
                  <Link
                    to={`/estudos-caso/${encodeURIComponent(study.idEstudoCaso)}`}
                    className="rounded-sm text-base font-semibold wrap-anywhere text-neutral-950 hover:text-indigo-700 hover:underline"
                  >
                    {study.nomeEstudante}
                  </Link>
                  <p className="text-sm wrap-anywhere text-neutral-700">
                    Estudo #{study.idEstudoCaso} · {study.periodoLetivo}
                  </p>
                  <span className="mt-1 inline-block rounded bg-violet-100 px-2 py-0.5 text-xs text-violet-900">
                    {labels[study.status] || study.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  )
}
