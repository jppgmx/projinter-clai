import { Link } from 'react-router-dom'
import { CardSecao } from '@/components/shared/CardSecao'
import { PageHeader } from '@/components/shared/PageHeader'

export function PlaceholderPage({ title }) {
  return (
    <div className="clai-page">
      <PageHeader titulo={title} />
      <CardSecao titulo="Não foi possível abrir esta página" className="space-y-3">
        <p className="text-3xl font-bold text-clai-ink">404</p>
        <p className="text-sm text-clai-text">
          O endereço pode estar incorreto ou a página pode ter sido movida.
        </p>
        <Link to="/" className="clai-btn-primary w-fit">
          Voltar ao início
        </Link>
      </CardSecao>
    </div>
  )
}
