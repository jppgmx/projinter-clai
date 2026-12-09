import { Card } from '@/components/card'
import { StateMessage } from '@/components/state-message'
import { useSessao } from '@/utils/auth'

export function MinhaConta() {
  const sessao = useSessao()

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-admin-texto">Minha conta</h1>
      <Card variant="admin" className="max-w-xl p-6">
        {sessao ? (
          <dl className="space-y-4 wrap-anywhere text-admin-texto">
            <div>
              <dt className="text-sm text-admin-texto-suave">Matrícula</dt>
              <dd>{sessao.matricula}</dd>
            </div>
            <div>
              <dt className="text-sm text-admin-texto-suave">Perfil</dt>
              <dd>{sessao.role}</dd>
            </div>
            <div>
              <dt className="text-sm text-admin-texto-suave">Papéis setoriais</dt>
              <dd>
                {sessao.papeisSetoriais.length > 0 ? (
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
