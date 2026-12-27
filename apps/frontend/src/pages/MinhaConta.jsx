import { CardSecao } from '@/components/shared/CardSecao'
import { PageHeader } from '@/components/shared/PageHeader'
import { StateMessage } from '@/components/shared/StateMessage'
import { useSair } from '@/hooks/useSair'
import { useSessao } from '@/services/authService'

export function MinhaContaPage() {
  const sair = useSair()
  const identidade = useSessao()
  const papeis = identidade?.papeisSetoriais ?? []

  return (
    <div className="clai-page">
      <PageHeader titulo="Minha conta" />
      <CardSecao titulo="Dados da sessão">
        {identidade ? (
          <div className="space-y-5">
            <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <dt className="text-xs font-medium text-clai-text">Matrícula</dt>
                <dd className="mt-1 text-sm wrap-anywhere text-clai-ink">{identidade.matricula}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-clai-text">Perfil</dt>
                <dd className="mt-1 text-sm text-clai-ink">{identidade.role}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-clai-text">Papéis setoriais</dt>
                <dd className="mt-1 text-sm text-clai-ink">
                  {papeis.length ? (
                    <ul className="list-inside list-disc">
                      {papeis.map((papel, indice) => (
                        <li key={`${indice}-${papel}`} className="wrap-anywhere">
                          {papel}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    'Nenhum papel setorial informado.'
                  )}
                </dd>
              </div>
            </dl>
            <button
              type="button"
              className="clai-btn-secondary"
              onClick={() => void sair()}
            >
              Sair
            </button>
          </div>
        ) : (
          <StateMessage kind="error" message="Não foi possível ler a identidade da sessão." />
        )}
      </CardSecao>
    </div>
  )
}