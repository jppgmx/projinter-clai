import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { CampoEditavel, type OpcaoCampo } from '@/components/campo-editavel'
import { Card } from '@/components/card'
import { DocumentosEstudo } from '@/components/estudo-caso/documentos-estudo'
import { SituacaoEstudo } from '@/components/estudo-caso/situacao-estudo'
import { StateMessage } from '@/components/state-message'
import { StatusBadge } from '@/components/status-badge'
import { linkAcao, linkVoltar, tituloSecao } from '@/styles/admin'
import type { AtualizacaoEstudo, EstudoCaso, Profissional } from '@/types/estudos'
import { ORIGENS_ENCAMINHAMENTO, SECOES, rotuloStatus, variantStatus, type CampoDef } from '@/utils/campos-estudo-caso'
import { atualizarEstudo, detalharEstudo, listarProfissionais } from '@/utils/estudos-caso'

const opcoesOrigem: OpcaoCampo[] = [{ valor: '', rotulo: 'Não informado' }, ...ORIGENS_ENCAMINHAMENTO.map((o) => ({ valor: o, rotulo: o }))]

function opcoesProfissional(campo: CampoDef, profissionais: Profissional[]): OpcaoCampo[] {
  const lista = profissionais.map((p) => ({ valor: String(p.idProfissional), rotulo: `${p.nomeProfissional} — ${p.papelCargo}` }))
  return campo.obrigatorio ? lista : [{ valor: '', rotulo: 'Não informado' }, ...lista]
}

export function EstudoCasoDetalhes() {
  const { id = '' } = useParams()
  const idEstudo = Number(id)
  const qc = useQueryClient()
  const consulta = useQuery({ queryKey: ['estudo-caso', idEstudo], queryFn: () => detalharEstudo(idEstudo) })
  const profissionais = useQuery({ queryKey: ['profissionais'], queryFn: listarProfissionais })
  const salvar = useMutation({
    mutationFn: (parte: AtualizacaoEstudo) => atualizarEstudo(idEstudo, parte),
    onSuccess: (estudo) => {
      qc.setQueryData(['estudo-caso', idEstudo], estudo)
      void qc.invalidateQueries({ queryKey: ['estudos-caso'] })
    },
  })

  if (consulta.isPending || profissionais.isPending) return <StateMessage kind="loading" />
  if (consulta.isError) return <StateMessage kind="error" message={consulta.error.message} />
  if (profissionais.isError) return <StateMessage kind="error" message={profissionais.error.message} />
  const estudo: EstudoCaso = consulta.data

  function campoEditavel(campo: CampoDef) {
    const comum = { label: campo.label, obrigatorio: campo.obrigatorio, dica: campo.dica, somenteLeitura: !estudo.editavel }
    if (campo.tipo === 'profissional') {
      const atual = estudo.profissionais[campo.chave]
      return (
        <CampoEditavel
          key={campo.chave}
          {...comum}
          valor={atual == null ? '' : String(atual)}
          opcoes={opcoesProfissional(campo, profissionais.data ?? [])}
          onSalvar={(v) => salvar.mutateAsync({ campos: {}, profissionais: { [campo.chave]: v ? Number(v) : null } })}
        />
      )
    }
    return (
      <CampoEditavel
        key={campo.chave}
        {...comum}
        valor={estudo.campos[campo.chave] ?? null}
        multilinha={campo.tipo === 'area'}
        opcoes={campo.tipo === 'origem' ? opcoesOrigem : undefined}
        onSalvar={(v) => salvar.mutateAsync({ campos: { [campo.chave]: v }, profissionais: {} })}
      />
    )
  }

  return (
    <div className="space-y-4">
      <div>
        <Link to="/estudos-caso" className={linkVoltar}>← Voltar aos estudos de caso</Link>
        <h1 className="text-2xl font-bold text-admin-texto">Estudo de caso #{estudo.idEstudoCaso}</h1>
        <p className="flex flex-wrap items-center gap-2 text-sm text-admin-texto-suave">
          <Link to={`/estudantes/${encodeURIComponent(estudo.matriculaEstudante)}`} className={linkAcao}>{estudo.nomeEstudante}</Link>
          <span>· Matrícula {estudo.matriculaEstudante}</span>
          <StatusBadge variant={variantStatus(estudo.status)} label={rotuloStatus(estudo.status)} />
        </p>
        {!estudo.editavel && <p role="status" className="mt-2 text-xs font-semibold text-admin-verde">{estudo.motivoBloqueio}</p>}
      </div>

      {SECOES.map((secao) => (
        <Card key={secao.titulo} variant="admin" className="p-4">
          <h2 className={tituloSecao}>{secao.titulo}</h2>
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            {secao.campos
              .filter((campo) => !campo.soSeOrigemOutro || estudo.campos.origemEncaminhamento === 'Outro')
              .map(campoEditavel)}
          </dl>
        </Card>
      ))}

      <SituacaoEstudo idEstudoCaso={estudo.idEstudoCaso} />
      <DocumentosEstudo idEstudoCaso={estudo.idEstudoCaso} editavel={estudo.editavel} />
    </div>
  )
}
