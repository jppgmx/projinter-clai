import type { UseQueryResult } from '@tanstack/react-query'
import { ArrowRight, FileText, Search, SquarePen, UserPlus, Users, type LucideIcon } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '@/components/card'
import { StateMessage } from '@/components/state-message'
import { useDashboard } from '@/utils/dashboard-api'
import { formatDate } from '@/utils/format-date'

const atalhos: { label: string; to: string; icon: LucideIcon }[] = [
  { label: 'Buscar estudante', to: '/estudantes', icon: Search },
  { label: 'Registrar estudante', to: '/estudantes/novo', icon: UserPlus },
  { label: 'Abrir estudo de caso', to: '/estudos-caso/novo', icon: SquarePen },
  { label: 'Consultar estudos', to: '/estudos-caso', icon: FileText },
]

const situacoes: Record<string, string> = {
  EM_ANDAMENTO: 'Em andamento',
  ARQUIVADO: 'Arquivado',
  TRANCADO: 'Trancado',
  FINALIZADO: 'Finalizado',
}

const cabecalho =
  'flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-admin-azul/20 pb-3'
const tituloCard = 'text-base font-bold text-admin-texto'
const linkVerTodos = 'rounded-sm text-sm font-medium text-admin-azul hover:underline'
const botaoTentar = 'mt-2 rounded-sm text-sm font-medium text-admin-azul underline underline-offset-2'
const linkResumo =
  'flex min-w-0 items-center gap-4 rounded-xl bg-admin-fundo p-5 hover:ring-2 hover:ring-admin-azul'
const iconeResumo = 'size-12 shrink-0 rounded-full bg-admin-azul-suave p-3 text-admin-azul'
const linkItem = 'rounded-sm text-sm font-semibold wrap-anywhere text-admin-texto hover:text-admin-azul hover:underline'
const textoItem = 'mt-1 text-sm wrap-anywhere text-admin-texto-suave'

function Atalhos() {
  const [hoje] = useState(() => new Date())

  return (
    <Card variant="admin" aria-labelledby="atalhos-titulo" className="@container min-w-0 p-4 sm:p-6">
      <div className={cabecalho}>
        <h2 id="atalhos-titulo" className={tituloCard}>
          Atalhos rápidos
        </h2>
        <time dateTime={hoje.toISOString().slice(0, 10)} className="text-sm tabular-nums text-admin-texto-suave">
          {formatDate(hoje)}
        </time>
      </div>
      <ul className="mt-4 grid gap-3 @lg:grid-cols-2 @3xl:grid-cols-4">
        {atalhos.map(({ label, to, icon: Icone }) => (
          <li key={to} className="min-w-0">
            <Link
              to={to}
              className="flex h-full min-h-14 items-center gap-2 rounded-xl bg-admin-fundo px-3 py-2.5 text-sm font-medium text-admin-texto hover:ring-2 hover:ring-admin-azul"
            >
              <Icone aria-hidden="true" className="size-8 shrink-0 rounded-full bg-admin-azul-suave p-2 text-admin-azul" />
              <span className="min-w-0 flex-1">{label}</span>
              <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-admin-texto-suave" />
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  )
}

function Resumo({ to, icone: Icone, numero, texto }: { to: string; icone: LucideIcon; numero: number | string; texto: string }) {
  return (
    <Link to={to} className={linkResumo}>
      <Icone aria-hidden="true" className={iconeResumo} />
      <div>
        <span className="text-3xl leading-none font-bold tabular-nums text-admin-texto">{numero}</span>
        <span className="mt-1 block text-sm font-semibold text-admin-verde">{texto}</span>
      </div>
    </Link>
  )
}

function VisaoGeral({
  students,
  studies,
}: {
  students: ReturnType<typeof useDashboard>['students']
  studies: ReturnType<typeof useDashboard>['studies']
}) {
  return (
    <Card variant="admin" aria-labelledby="resumo-titulo" className="min-w-0 p-4 sm:p-6">
      <h2 id="resumo-titulo" className={tituloCard}>
        Visão geral
      </h2>
      <div className="mt-4 grid gap-3">
        <Resumo
          to="/estudantes"
          icone={Users}
          numero={students.isSuccess ? students.data.length : '—'}
          texto="Estudantes cadastrados"
        />
        <Resumo
          to="/estudos-caso"
          icone={FileText}
          numero={studies.isSuccess ? studies.data.length : '—'}
          texto="Estudos de caso"
        />
      </div>
    </Card>
  )
}

function Painel({ id, titulo, verTodos, children }: { id: string; titulo: string; verTodos: string; children: ReactNode }) {
  return (
    <Card variant="admin" aria-labelledby={id} className="min-w-0 p-4 sm:p-6">
      <div className={`${cabecalho} mb-3`}>
        <h2 id={id} className={tituloCard}>
          {titulo}
        </h2>
        <Link to={verTodos} className={linkVerTodos}>
          Ver todos ›
        </Link>
      </div>
      {children}
    </Card>
  )
}

/** Trata carregando, erro e vazio uma vez só, e mostra até 4 itens. */
function Lista<T>({
  consulta,
  erro,
  vazio,
  children,
}: {
  consulta: UseQueryResult<T[]>
  erro: string
  vazio: string
  children: (itens: T[]) => ReactNode
}) {
  if (consulta.isPending) return <StateMessage kind="loading" />
  if (consulta.isError) {
    return (
      <>
        <StateMessage kind="error" message={erro} />
        <button type="button" onClick={() => void consulta.refetch()} className={botaoTentar}>
          Tentar novamente
        </button>
      </>
    )
  }
  if (!consulta.data.length) return <StateMessage kind="empty" message={vazio} />
  return <ul className="divide-y divide-admin-azul/15">{children(consulta.data.slice(0, 4))}</ul>
}

export function Dashboard() {
  const { students, studies } = useDashboard()

  return (
    <div className="@container grid gap-4 sm:gap-6">
      <h1 className="sr-only">Início</h1>

      <div className="grid gap-4 sm:gap-6 @4xl:grid-cols-3">
        <div className="@4xl:col-span-2">
          <Atalhos />
        </div>
        <VisaoGeral students={students} studies={studies} />
      </div>

      <div className="grid gap-4 sm:gap-6 @3xl:grid-cols-2">
        <Painel id="estudantes-titulo" titulo="Estudantes cadastrados" verTodos="/estudantes">
          <Lista
            consulta={students}
            erro="Não foi possível consultar estudantes. Confira o backend na porta 8080."
            vazio="Nenhum estudante cadastrado."
          >
            {(itens) =>
              itens.map((student) => (
                <li key={student.matricula} className="py-3 last:pb-0">
                  <Link to={`/estudantes/${encodeURIComponent(student.matricula)}`} className={linkItem}>
                    {student.nomeEstudante}
                  </Link>
                  <p className={textoItem}>
                    {student.curso?.nomeCurso} · {student.matricula}
                  </p>
                </li>
              ))
            }
          </Lista>
        </Painel>

        <Painel id="estudos-titulo" titulo="Estudos de caso recentes" verTodos="/estudos-caso">
          <Lista
            consulta={studies}
            erro="Não foi possível consultar estudos de caso. Confira o backend na porta 8080."
            vazio="Nenhum estudo de caso cadastrado."
          >
            {(itens) =>
              itens.map((study) => (
                <li key={study.idEstudoCaso} className="py-3 last:pb-0">
                  <Link to={`/estudos-caso/${encodeURIComponent(study.idEstudoCaso)}`} className={linkItem}>
                    {study.nomeEstudante}
                  </Link>
                  <p className={textoItem}>
                    Estudo #{study.idEstudoCaso} · {study.periodoLetivo}
                  </p>
                  <span className="mt-2 inline-block rounded-full bg-admin-azul-suave px-2.5 py-0.5 text-xs font-medium text-admin-azul">
                    {situacoes[study.status] ?? study.status}
                  </span>
                </li>
              ))
            }
          </Lista>
        </Painel>
      </div>
    </div>
  )
}