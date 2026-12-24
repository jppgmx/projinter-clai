import { SITUACOES_LABEL } from '@/lib/camposEstudoCaso'
import { StateMessage } from '@/components/shared/StateMessage'
import { Button } from '@/components/ui/button'
import { controlePlanoClassName } from '@/components/planos-acao/PlanoAcaoForm'
export function VinculoPlanoAcao({
  estudantes,
  estudos,
  matricula,
  estudoId,
  erroEstudo,
  selecionarEstudante,
  selecionarEstudo,
}) {
  return (
    <fieldset className="space-y-4">
      <legend className="text-sm font-semibold text-clai-ink">Vínculo do plano</legend>
      {estudantes.isPending && <StateMessage kind="loading" message="Carregando estudantes…" />}
      {estudantes.isError && (
        <>
          <StateMessage kind="error" message={estudantes.error.message} />
          <Button type="button" variant="clai-outline" onClick={() => void estudantes.refetch()}>
            Tentar novamente
          </Button>
        </>
      )}
      {estudantes.isSuccess && estudantes.data.length === 0 && (
        <StateMessage kind="empty" message="Nenhum estudante cadastrado." />
      )}
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="plano-estudante" className="clai-label">
            Estudante *
          </label>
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
            <Button type="button" variant="clai-outline" onClick={() => void estudos.refetch()}>
              Tentar novamente
            </Button>
          </>
        )}
        {matricula && estudos.isSuccess && estudos.data.length === 0 && (
          <StateMessage kind="empty" message="Este estudante ainda não tem estudos de caso." />
        )}
        <div>
          <label htmlFor="plano-estudo" className="clai-label">
            Estudo de caso *
          </label>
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
                Estudo {estudo.idEstudoCaso} · {estudo.periodoLetivo} ·{' '}
                {SITUACOES_LABEL[estudo.status] ?? estudo.status}
              </option>
            ))}
          </select>
          {erroEstudo && (
            <p id="plano-estudo-erro" className="mt-1 text-xs text-error-text">
              {erroEstudo}
            </p>
          )}
        </div>
      </div>
    </fieldset>
  )
}
