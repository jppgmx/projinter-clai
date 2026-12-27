import { Link } from 'react-router-dom'
import { CardSecao } from '@/components/shared/CardSecao'
import { PageHeader } from '@/components/shared/PageHeader'
import { StateMessage } from '@/components/shared/StateMessage'

export function AcessoNegadoPage() {
  return (
    <div className="clai-page">
      <PageHeader titulo="Acesso negado" />
      <CardSecao titulo="Sem permissão" className="space-y-4">
        <StateMessage kind="error" message="Você não tem permissão para acessar esta página." />
        <Link to="/" className="clai-btn-primary w-fit">
          Voltar ao início
        </Link>
      </CardSecao>
    </div>
  )
}
