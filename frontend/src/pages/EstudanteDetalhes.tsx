import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { Card } from '@/components/card'
import { CampoEditavel } from '@/components/campo-editavel'
import { StateMessage } from '@/components/state-message'
import type { CampoEstudante } from '@/types/estudantes'
import { linkAcao, linkVoltar, tituloSecao } from '@/styles/admin'
import { atualizarCampo, detalharEstudante } from '@/utils/estudantes'

import { listarEstudosDoEstudante } from '@/utils/estudos-caso'

const secoes: { titulo: string; campos: { campo: CampoEstudante; label: string }[] }[] = [
  {
    titulo: 'Identificação',
    campos: [
      { campo: 'nomeEstudante', label: 'Nome completo' },
      { campo: 'turma', label: 'Turma' },
      { campo: 'periodoIngresso', label: 'Período de ingresso' },
      { campo: 'dataNascimentoIdade', label: 'Data de nascimento / idade' },
    ],
  },
  {
    titulo: 'Contato do estudante',
    campos: [
      { campo: 'telefoneEstudante', label: 'Telefone' },
      { campo: 'emailEstudante', label: 'E-mail' },
    ],
  },
  {
    titulo: 'Responsável',
    campos: [
      { campo: 'nomeResponsavel', label: 'Nome' },
      { campo: 'grauParentesco', label: 'Grau de parentesco' },
      { campo: 'telefoneResponsavel', label: 'Telefone' },
      { campo: 'emailResponsavel', label: 'E-mail' },
    ],
  },
]

export function EstudanteDetalhes() {
  const { matricula = '' } = useParams()
  const qc = useQueryClient()
  const consulta = useQuery({ queryKey: ['estudante', matricula], queryFn: () => detalharEstudante(matricula) })
  const historico = useQuery({
    queryKey: ['estudos-caso', 'estudante', matricula],
    queryFn: () => listarEstudosDoEstudante(matricula),
    enabled: consulta.isSuccess,
  })
  const salvar = useMutation({
    scope: { id: `editar-estudante-${matricula}` },
    mutationFn: ({ campo, valor }: { campo: CampoEstudante; valor: string }) => atualizarCampo(matricula, campo, valor),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['estudante', matricula] })
      void qc.invalidateQueries({ queryKey: ['estudantes'] })
    },
  })

  if (consulta.isPending) return <StateMessage kind="loading" />
  if (consulta.isError) return <StateMessage kind="error" message={consulta.error.message} />
  const e = consulta.data

  return (
    <div className="space-y-4">
      <div>
        <Link to="/estudantes" className={linkVoltar}>← Voltar aos estudantes</Link>
        <h1 className="text-2xl font-bold text-admin-texto">{e.nomeEstudante}</h1>
        <p className="text-sm text-admin-texto-suave">Matrícula {e.matricula} · {e.curso.nomeCurso}</p>
      </div>

      {secoes.map(({ titulo, campos }) => (
        <Card key={titulo} variant="admin" className="p-4">
          <h2 className={tituloSecao}>{titulo}</h2>
          <dl className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {campos.map(({ campo, label }) => (
              <CampoEditavel
                key={campo}
                label={label}
                valor={e[campo]}
                onSalvar={(valor) => salvar.mutateAsync({ campo, valor })}
              />
            ))}
          </dl>
        </Card>
      ))}
      <Card variant="admin" className="space-y-3 p-4">
        <h2 className={tituloSecao}>Histórico de estudos de caso</h2>
        {historico.isPending ? (
          <StateMessage kind="loading" />
        ) : historico.isError ? (
          <StateMessage kind="error" message={historico.error.message} />
        ) : historico.data.length === 0 ? (
          <StateMessage kind="empty" message="Nenhum estudo de caso para este estudante." />
        ) : (
          <ul className="space-y-2">
            {historico.data.map((estudo) => (
              <li key={estudo.idEstudoCaso}>
                <Link to={`/estudos-caso/${estudo.idEstudoCaso}`} className={linkAcao}>
                  Estudo #{estudo.idEstudoCaso} · {estudo.periodoLetivo}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}
