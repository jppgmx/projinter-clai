import { Link } from 'react-router-dom'
import { CardSecao } from '@/components/shared/CardSecao'
import { PageHeader } from '@/components/shared/PageHeader'
import { StateMessage } from '@/components/shared/StateMessage'

export function ErroGlobalPage() {
  return (
    <div className="clai-page">
      <PageHeader titulo="Erro inesperado" />
      <CardSecao titulo="Algo deu errado" className="space-y-4">
        <StateMessage kind="error" message="Não foi possível carregar esta página." />
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            className="clai-btn-primary"
            onClick={() => window.location.reload()}
          >
            Recarregar página
          </button>
          <Link to="/" className="clai-btn-secondary">
            Voltar ao início
          </Link>
        </div>
      </CardSecao>
    </div>
  )
}
