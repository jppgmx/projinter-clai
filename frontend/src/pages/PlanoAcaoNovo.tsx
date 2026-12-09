import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Card } from '@/components/card'
import { FormularioPlano } from '@/components/plano-acao/formulario-plano'
import { StateMessage } from '@/components/state-message'
import { StatusBadge } from '@/components/status-badge'
import { linkVoltar, tentarNovamente } from '@/styles/clai'
import { rotuloStatus, variantStatus } from '@/utils/campos-estudo-caso'
import { guardarPlanoNaLista } from '@/utils/consulta-planos-acao'
import { listarResumosEstudantes } from '@/utils/estudantes'
import { listarEstudosDoEstudante } from '@/utils/estudos-caso'
import { criarPlano } from '@/utils/planos-acao'

export function PlanoAcaoNovo() {
  const [matricula, setMatricula] = useState('')
  const [idEstudoCaso, setIdEstudoCaso] = useState('')
  const navegar = useNavigate()
  const cliente = useQueryClient()
  const estudantes = useQuery({ queryKey: ['estudantes', ''], queryFn: () => listarResumosEstudantes() })
  const estudos = useQuery({
    queryKey: ['estudos-caso', 'estudante', matricula],
    queryFn: () => listarEstudosDoEstudante(matricula),
    enabled: Boolean(matricula),
  })
  const estudo = estudos.data?.find((item) => String(item.idEstudoCaso) === idEstudoCaso)

  return (
    <div className="clai-page">
      <div>
        <Link to="/planos-acao" className={linkVoltar}>← Voltar aos planos de ação</Link>
        <h1 className="clai-title">Novo plano de ação</h1>
        <p className="text-xs text-admin-texto-suave">Campos com * são obrigatórios.</p>
      </div>

      {estudantes.isPending ? (
        <Card variant="admin" className="p-4"><StateMessage kind="loading" /></Card>
      ) : estudantes.isError ? (
        <Card variant="admin" className="p-4">
          <StateMessage kind="error" message={estudantes.error.message} />
          <button type="button" className={tentarNovamente} onClick={() => void estudantes.refetch()}>Tentar novamente</button>
        </Card>
      ) : estudantes.data.length === 0 ? (
        <Card variant="admin" className="p-4"><StateMessage kind="empty" message="Nenhum estudante cadastrado." /></Card>
      ) : (
        <FormularioPlano
          rotulo="Criar plano de ação"
          desabilitado={Boolean(matricula && (estudos.isPending || estudos.isError || estudos.data.length === 0))}
          validarVinculo={() => {
            const erros: Record<string, string> = {}
            if (!matricula) erros.matriculaEstudante = 'Selecione um estudante.'
            else if (!estudo) erros.idEstudoCaso = 'Selecione um estudo de caso.'
            return erros
          }}
          aoSalvar={async (dados) => {
            const plano = await criarPlano({ idEstudoCaso: Number(idEstudoCaso), dados })
            await guardarPlanoNaLista(cliente, plano)
            void navegar(`/planos-acao/${plano.idPlanoAcao}`, { replace: true })
          }}
          vinculo={(erros, limparErro) => (
            <>
              <div className="min-w-0 sm:col-span-2">
                <label htmlFor="matriculaEstudante" className="block text-xs font-medium">Estudante <span aria-hidden="true">*</span></label>
                <select id="matriculaEstudante" required className="clai-field" value={matricula}
                  aria-invalid={Boolean(erros.matriculaEstudante)}
                  aria-describedby={erros.matriculaEstudante ? 'matriculaEstudante-erro' : undefined}
                  onChange={(e) => {
                    setMatricula(e.target.value)
                    setIdEstudoCaso('')
                    limparErro('matriculaEstudante')
                    limparErro('idEstudoCaso')
                  }}>
                  <option value="">Selecione um estudante</option>
                  {estudantes.data.map((item) => <option key={item.matricula} value={item.matricula}>{item.nomeEstudante} ({item.matricula})</option>)}
                </select>
                {erros.matriculaEstudante && <small id="matriculaEstudante-erro" role="alert" className="mt-1 block text-xs text-red-700">{erros.matriculaEstudante}</small>}
              </div>
              <div className="min-w-0 sm:col-span-2">
                <label htmlFor="idEstudoCaso" className="block text-xs font-medium">Estudo de caso <span aria-hidden="true">*</span></label>
                <select id="idEstudoCaso" required className="clai-field" value={idEstudoCaso}
                  disabled={!matricula || !estudos.data?.length || estudos.isError}
                  aria-invalid={Boolean(erros.idEstudoCaso)}
                  aria-describedby={erros.idEstudoCaso ? 'idEstudoCaso-erro' : undefined}
                  onChange={(e) => { setIdEstudoCaso(e.target.value); limparErro('idEstudoCaso') }}>
                  <option value="">Selecione um estudo de caso</option>
                  {estudos.data?.map((item) => <option key={item.idEstudoCaso} value={item.idEstudoCaso}>Estudo #{item.idEstudoCaso} · {item.periodoLetivo}</option>)}
                </select>
                {erros.idEstudoCaso && <small id="idEstudoCaso-erro" role="alert" className="mt-1 block text-xs text-red-700">{erros.idEstudoCaso}</small>}
                {matricula && estudos.isPending && <StateMessage kind="loading" compact />}
                {estudos.isError && (
                  <>
                    <StateMessage kind="error" compact message={estudos.error.message} />
                    <button type="button" className={tentarNovamente} onClick={() => void estudos.refetch()}>Tentar novamente</button>
                  </>
                )}
                {estudos.isSuccess && estudos.data.length === 0 && <StateMessage kind="empty" compact message="O estudante ainda não tem estudos de caso." />}
                {estudo && (
                  <div className="mt-2 space-y-2">
                    <StatusBadge variant={variantStatus(estudo.status)} label={rotuloStatus(estudo.status)} />
                    {['ARQUIVADO', 'TRANCADO', 'FINALIZADO'].includes(estudo.status) && (
                      <p role="status" className="text-xs text-admin-texto-suave">Você pode criar um plano de ação para este estudo mesmo com a situação indicada.</p>
                    )}
                  </div>
                )}
              </div>
            </>
          )}
        />
      )}
    </div>
  )
}
