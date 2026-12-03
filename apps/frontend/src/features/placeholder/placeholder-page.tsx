import { Link } from 'react-router-dom'
import { Card } from '@/shared/components/card'
import { Button } from '@/shared/components/ui/button'

export function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="clai-page">
      <h1 className="clai-title">{title}</h1>
      <Card variant="clai" className="space-y-2 p-4">
        <p className="text-[28px] leading-none font-bold text-clai-ink">404</p>
        <p className="text-[15px] font-semibold text-clai-ink">Não foi possível abrir esta página</p>
        <p className="text-xs text-clai-text">
          O endereço pode estar incorreto ou a página pode ter sido movida.
        </p>
        <Button asChild variant="clai">
          <Link to="/">Voltar ao início</Link>
        </Button>
      </Card>
    </div>
  )
}
