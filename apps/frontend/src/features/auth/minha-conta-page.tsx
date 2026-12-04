import { useQueryClient } from '@tanstack/react-query'
import { Card } from '@/shared/components/card'
import { StateMessage } from '@/shared/components/state-message'
import { sessaoQueryKey, type Identidade } from './auth-api'
import { LogoutButton } from './logout-button'

export function MinhaContaPage() {
  const identidade = useQueryClient().getQueryData<Identidade>(sessaoQueryKey)

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold">Minha conta</h1>
      {identidade ? (
        <Card className="max-w-xl space-y-5 p-6">
          <dl className="space-y-4">
            <div>
              <dt className="text-sm text-muted-foreground">Matrícula</dt>
              <dd className="wrap-break-word font-medium">{identidade.matricula}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Perfil</dt>
              <dd className="font-medium">{identidade.role}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Papéis setoriais</dt>
              <dd>
                {identidade.papeisSetoriais.length ? (
                  <ul className="list-inside list-disc">
                    {identidade.papeisSetoriais.map((papel, indice) => (
                      <li key={`${indice}-${papel}`} className="wrap-break-word">{papel}</li>
                    ))}
                  </ul>
                ) : (
                  <p>Nenhum papel setorial atribuído.</p>
                )}
              </dd>
            </div>
          </dl>
          <div className="w-fit rounded-lg bg-neutral-900">
            <LogoutButton />
          </div>
        </Card>
      ) : (
        <StateMessage kind="error" message="Não foi possível carregar a identidade da sessão." />
      )}
    </div>
  )
}
