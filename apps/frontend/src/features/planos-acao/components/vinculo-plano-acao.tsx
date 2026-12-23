import { FormSection } from '@/shared/components/form-section'
import type { UseQueryResult } from '@tanstack/react-query'
import type { ResumoEstudante } from '@/features/estudantes/types'
import type { ResumoEstudoCaso } from '@/features/estudos-caso/types'
import { SITUACOES_LABEL } from '@/features/estudos-caso/campos-estudo-caso'
import { StateMessage } from '@/shared/components/state-message'
import { Button } from '@/shared/components/ui/button'
import { controlePlanoClassName } from './plano-acao-form'

interface Props {
  estudantes: UseQueryResult<ResumoEstudante[]>
  estudos: UseQueryResult<ResumoEstudoCaso[]>
  matricula: string
  estudoId: string
  erroEstudo?: string
  selecionarEstudante: (matricula: string) => void
  selecionarEstudo: (id: string) => void
}

export function VinculoPlanoAcao({
  estudantes, estudos, matricula, estudoId, erroEstudo, selecionarEstudante, selecionarEstudo,
}: Props) {
  return (
    <FormSection
      title="Vínculo do plano"
      contentClassName="grid gap-3 @2xl:grid-cols-2 [&>*:not(div)]:col-span-full"
    >
      {estudantes.isPending && <StateMessage kind="loading" message="Carregando estudantes…" />}
      {estudantes.isError && (
        <>
          <StateMessage kind="error" message={estudantes.error.message} />
          <Button type="button" variant="outline" onClick={() => void estudantes.refetch()}>
            Tentar novamente
          </Button>
        </>
      )}
      {estudantes.isSuccess && estudantes.data.length === 0 && (
        <StateMessage kind="empty" message="Nenhum estudante cadastrado." />
      )}
      <div className="min-w-0 space-y-1">
        <label htmlFor="plano-estudante" className="block text-sm font-medium">Estudante *</label>
        <select
          id="plano-estudante"
          className={controlePlanoClassName}
          required
          disabled={!estudantes.isSuccess || !estudantes.data.length}
          value={matricula}
          onChange={(event) => selecionarEstudante(event.target.value)}
        >
          <option value="">Selecione um estudante</option>
          {estudantes.data?.map((estudante) => (
            <option key={estudante.matricula} value={estudante.matricula}>
              {estudante.nomeEstudante} ({estudante.matricula})
            </option>
          ))}
        </select>
      </div>
      {matricula && estudos.isPending && (
        <StateMessage kind="loading" message="Carregando estudos de caso…" />
      )}
      {matricula && estudos.isError && (
        <>
          <StateMessage kind="error" message={estudos.error.message} />
          <Button type="button" variant="outline" onClick={() => void estudos.refetch()}>
            Tentar novamente
          </Button>
        </>
      )}
      {matricula && estudos.isSuccess && estudos.data.length === 0 && (
        <StateMessage kind="empty" message="Este estudante ainda não tem estudos de caso." />
      )}
      <div className="min-w-0 space-y-1">
        <label htmlFor="plano-estudo" className="block text-sm font-medium">Estudo de caso *</label>
        <select
          id="plano-estudo"
          className={controlePlanoClassName}
          required
          aria-invalid={Boolean(erroEstudo)}
          aria-describedby={erroEstudo ? 'plano-estudo-erro' : undefined}
          disabled={!matricula || !estudos.isSuccess || !estudos.data.length}
          value={estudoId}
          onChange={(event) => selecionarEstudo(event.target.value)}
        >
          <option value="">Selecione um estudo de caso</option>
          {estudos.data?.map((estudo) => (
            <option key={estudo.idEstudoCaso} value={estudo.idEstudoCaso}>
              Estudo {estudo.idEstudoCaso} · {estudo.periodoLetivo} · {SITUACOES_LABEL[estudo.status] ?? estudo.status}
            </option>
          ))}
        </select>
        {erroEstudo && <p id="plano-estudo-erro" className="text-sm text-red-700">{erroEstudo}</p>}
      </div>
    </FormSection>
  )
}
