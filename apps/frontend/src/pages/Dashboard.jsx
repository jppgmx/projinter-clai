/*import { FileText, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card } from '@/components/shared/Card'
import { StateMessage } from '@/components/shared/StateMessage'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { QuickShortcuts } from '@/components/shared/QuickShortcuts'
import { useDashboard } from '@/hooks/useDashboard'

// Rótulo e variante visual de cada situação do estudo de caso.
const situacoes = {
  EM_ANDAMENTO: { label: 'Em andamento', variant: 'progress' },
  TRANCADO: { label: 'Trancado', variant: 'alert' },
  ARQUIVADO: { label: 'Arquivado', variant: 'neutral' },
  FINALIZADO: { label: 'Finalizado', variant: 'neutral' },
}

// Iniciais para o avatar de texto (ex.: "Ana Beatriz Souza" -> "AS").
function iniciais(nome = '') {
  const partes = nome.trim().split(/\s+/).filter(Boolean)
  if (!partes.length) return '?'
  const primeira = partes[0][0]
  const ultima = partes.length > 1 ? partes[partes.length - 1][0] : ''
  return (primeira + ultima).toUpperCase()
}

function Avatar({ nome }) {
  return (
    <span
      aria-hidden="true"
      className="flex size-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-700"
    >
      {iniciais(nome)}
    </span>
  )
}

function Indicador({ titulo, valor, icone: Icone, to }) {
  return (
    <Link
      to={to}
      className="flex min-w-0 items-center gap-3 rounded-lg border border-neutral-200 bg-neutral-50 p-4 hover:border-neutral-400 hover:bg-white"
    >
      <Icone aria-hidden="true" className="size-10 shrink-0 rounded-lg bg-indigo-50 p-2.5 text-indigo-700" />
      <div className="min-w-0">
        <span className="block text-2xl leading-none font-semibold tabular-nums text-neutral-950">{valor}</span>
        <span className="mt-1 block text-sm text-neutral-700">{titulo}</span>
      </div>
    </Link>
  )
}

function ErroComTentativa({ mensagem, onTentar }) {
  return (
    <>
      <StateMessage kind="error" message={mensagem} />
      <button
        type="button"
        onClick={onTentar}
        className="mt-2 rounded-sm text-sm font-medium text-indigo-700 underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        Tentar novamente
      </button>
    </>
  )
}

function CabecalhoCard({ id, titulo, to }) {
  return (
    <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-neutral-200 pb-3">
      <h2 id={id} className="text-base font-semibold text-neutral-950">
        {titulo}
      </h2>
      <Link to={to} className="rounded-sm text-sm font-medium text-indigo-700 hover:underline">
        Ver todos ›
      </Link>
    </div>
  )
}

export function DashboardPage() {
  const { students, studies } = useDashboard()

  // Contagem derivada: quantos estudos estão em andamento (só quando a lista carregou).
  const emAndamento = studies.isSuccess
    ? studies.data.filter((estudo) => estudo.status === 'EM_ANDAMENTO').length
    : '—'

  return (
    <div className="@container grid gap-4 sm:gap-6">
      <h1 className="sr-only">Início</h1>
      <QuickShortcuts />

      <Card aria-labelledby="resumo-titulo" className="min-w-0 p-4 sm:p-6">
        <h2 id="resumo-titulo" className="text-base font-semibold text-neutral-950">
          Visão geral
        </h2>
        <div className="mt-4 grid gap-3 @lg:grid-cols-3">
          <Indicador
            to="/estudantes"
            titulo="Estudantes cadastrados"
            icone={Users}
            valor={students.isSuccess ? students.data.length : '—'}
          />
          <Indicador
            to="/estudos-caso"
            titulo="Estudos de caso"
            icone={FileText}
            valor={studies.isSuccess ? studies.data.length : '—'}
          />
          <Indicador to="/estudos-caso" titulo="Em andamento" icone={FileText} valor={emAndamento} />
        </div>
      </Card>

      <div className="grid gap-4 sm:gap-6 @3xl:grid-cols-2">
        <Card aria-labelledby="estudantes-titulo" className="min-w-0 p-4 sm:p-6">
          <CabecalhoCard id="estudantes-titulo" titulo="Estudantes cadastrados" to="/estudantes" />
          {students.isPending ? (
            <StateMessage kind="loading" />
          ) : students.isError ? (
            <ErroComTentativa
              mensagem="Não foi possível consultar estudantes. Confira o backend na porta 8080."
              onTentar={() => void students.refetch()}
            />
          ) : !students.data.length ? (
            <StateMessage kind="empty" message="Nenhum estudante cadastrado." />
          ) : (
            <ul className="divide-y divide-neutral-200">
              {students.data.slice(0, 4).map((student) => (
                <li key={student.matricula} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                  <Avatar nome={student.nomeEstudante} />
                  <div className="min-w-0">
                    <Link
                      to={`/estudantes/${encodeURIComponent(student.matricula)}`}
                      className="rounded-sm text-sm font-semibold wrap-anywhere text-neutral-950 hover:text-indigo-700 hover:underline"
                    >
                      {student.nomeEstudante}
                    </Link>
                    <p className="mt-0.5 text-sm wrap-anywhere text-neutral-700">
                      {student.curso?.nomeCurso} · {student.matricula}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card aria-labelledby="estudos-titulo" className="min-w-0 p-4 sm:p-6">
          <CabecalhoCard id="estudos-titulo" titulo="Estudos de caso recentes" to="/estudos-caso" />
          {studies.isPending ? (
            <StateMessage kind="loading" />
          ) : studies.isError ? (
            <ErroComTentativa
              mensagem="Não foi possível consultar estudos de caso. Confira o backend na porta 8080."
              onTentar={() => void studies.refetch()}
            />
          ) : !studies.data.length ? (
            <StateMessage kind="empty" message="Nenhum estudo de caso cadastrado." />
          ) : (
            <ul className="divide-y divide-neutral-200">
              {studies.data.slice(0, 4).map((study) => {
                const situacao = situacoes[study.status] ?? { label: study.status, variant: 'neutral' }
                return (
                  <li key={study.idEstudoCaso} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                    <Avatar nome={study.nomeEstudante} />
                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/estudos-caso/${encodeURIComponent(study.idEstudoCaso)}`}
                        className="rounded-sm text-sm font-semibold wrap-anywhere text-neutral-950 hover:text-indigo-700 hover:underline"
                      >
                        {study.nomeEstudante}
                      </Link>
                      <p className="mt-0.5 text-sm wrap-anywhere text-neutral-700">
                        Estudo #{study.idEstudoCaso} · {study.periodoLetivo}
                      </p>
                      <div className="mt-2">
                        <StatusBadge variant={situacao.variant} label={situacao.label} />
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </Card>
      </div>
    </div>
  )
}*/

import { FileText, Users } from 'lucide-react'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { StateMessage } from '@/components/shared/StateMessage'
import { QuickShortcuts } from '@/components/shared/QuickShortcuts'
import { CardSecao } from '@/components/shared/CardSecao'
import { MetricaCard } from '@/components/shared/MetricaCard'
import { ItemLista } from '@/components/shared/ItemLista'
import { ErroComTentativa } from '@/components/shared/ErroComTentativa'
import { PageHeader } from '@/components/shared/PageHeader'
import { useDashboard } from '@/hooks/useDashboard'

// Rótulo e variante visual de cada situação do estudo de caso.
const situacoes = {
  EM_ANDAMENTO: { label: 'Em andamento', variant: 'progress' },
  TRANCADO: { label: 'Trancado', variant: 'alert' },
  ARQUIVADO: { label: 'Arquivado', variant: 'neutral' },
  FINALIZADO: { label: 'Finalizado', variant: 'neutral' },
}

export function DashboardPage() {
  const { students, studies } = useDashboard()

  // Contagem derivada: estudos em andamento (só quando a lista carregou).
  const emAndamento = studies.isSuccess
    ? studies.data.filter((estudo) => estudo.status === 'EM_ANDAMENTO').length
    : '—'

  return (
    <div className="clai-page @container">
      <PageHeader titulo="Início" />
      <QuickShortcuts />

      <CardSecao id="resumo-titulo" titulo="Visão geral">
        <div className="grid gap-3 @lg:grid-cols-3">
          <MetricaCard
            to="/estudantes"
            rotulo="Estudantes cadastrados"
            icone={Users}
            valor={students.isSuccess ? students.data.length : '—'}
          />
          <MetricaCard
            to="/estudos-caso"
            rotulo="Estudos de caso"
            icone={FileText}
            valor={studies.isSuccess ? studies.data.length : '—'}
          />
          <MetricaCard to="/estudos-caso" rotulo="Em andamento" icone={FileText} valor={emAndamento} />
        </div>
      </CardSecao>

      <div className="grid gap-4 sm:gap-6 @3xl:grid-cols-2">
        <CardSecao id="estudantes-titulo" titulo="Estudantes cadastrados" acaoPara="/estudantes">
          {students.isPending ? (
            <StateMessage kind="loading" />
          ) : students.isError ? (
            <ErroComTentativa
              mensagem="Não foi possível consultar estudantes. Confira o backend na porta 8080."
              onTentar={() => void students.refetch()}
            />
          ) : !students.data.length ? (
            <StateMessage kind="empty" message="Nenhum estudante cadastrado." />
          ) : (
            <ul className="clai-list">
              {students.data.slice(0, 4).map((student) => (
                <ItemLista
                  key={student.matricula}
                  nome={student.nomeEstudante}
                  para={`/estudantes/${encodeURIComponent(student.matricula)}`}
                  subtitulo={`${student.curso?.nomeCurso} · ${student.matricula}`}
                />
              ))}
            </ul>
          )}
        </CardSecao>

        <CardSecao id="estudos-titulo" titulo="Estudos de caso recentes" acaoPara="/estudos-caso">
          {studies.isPending ? (
            <StateMessage kind="loading" />
          ) : studies.isError ? (
            <ErroComTentativa
              mensagem="Não foi possível consultar estudos de caso. Confira o backend na porta 8080."
              onTentar={() => void studies.refetch()}
            />
          ) : !studies.data.length ? (
            <StateMessage kind="empty" message="Nenhum estudo de caso cadastrado." />
          ) : (
            <ul className="clai-list">
              {studies.data.slice(0, 4).map((study) => {
                const situacao = situacoes[study.status] ?? { label: study.status, variant: 'neutral' }
                return (
                  <ItemLista
                    key={study.idEstudoCaso}
                    nome={study.nomeEstudante}
                    para={`/estudos-caso/${encodeURIComponent(study.idEstudoCaso)}`}
                    subtitulo={`Estudo #${study.idEstudoCaso} · ${study.periodoLetivo}`}
                  >
                    <StatusBadge variant={situacao.variant} label={situacao.label} />
                  </ItemLista>
                )
              })}
            </ul>
          )}
        </CardSecao>
      </div>
    </div>
  )
}