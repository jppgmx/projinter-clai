import { useQueryClient } from '@tanstack/react-query'
import { Card } from '@/shared/components/card'
import { StateMessage } from '@/shared/components/state-message'
import { sessaoQueryKey, type Identidade } from './auth-api'

export function MinhaContaPage() {
  const sessao = useQueryClient().getQueryData<Identidade>(sessaoQueryKey)

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Minha conta</h1>
      <Card className="@container p-4 sm:p-5">
        {sessao ? (
          <dl className="grid gap-4 wrap-anywhere @lg:grid-cols-2 @3xl:grid-cols-3 [&>div]:min-w-0">
            <div>
              <dt className="text-sm text-neutral-600">Matrícula</dt>
              <dd className="mt-1 font-medium">{sessao.matricula}</dd>
            </div>
            <div>
              <dt className="text-sm text-neutral-600">Perfil</dt>
              <dd className="mt-1 font-medium">{sessao.role}</dd>
            </div>
            <div>
              <dt className="text-sm text-neutral-600">Papéis setoriais</dt>
              <dd className="mt-1 font-medium">
                {sessao.papeisSetoriais.length ? (
                  <ul className="list-disc space-y-1 pl-5">
                    {sessao.papeisSetoriais.map((papel, indice) => (
                      <li key={`${papel}-${indice}`}>{papel}</li>
                    ))}
                  </ul>
                ) : (
                  'Nenhum papel setorial informado.'
                )}
              </dd>
            </div>
          </dl>
        ) : (
          <StateMessage kind="error" message="Não foi possível ler a identidade da sessão." />
        )}
      </Card>
    </div>
  )
}
