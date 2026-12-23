import { Link } from 'react-router-dom'
import { Card } from '@/shared/components/card'
import { StateMessage } from '@/shared/components/state-message'
import { Button } from '@/shared/components/ui/button'

export function ErroGlobalPage() {
  return (
    <Card className="mx-auto max-w-xl p-5 sm:p-6">
      <h1 className="clai-title">Erro inesperado</h1>
      <StateMessage kind="error" message="Não foi possível carregar esta página." />
      <div className="flex flex-wrap gap-3">
        <Button type="button" onClick={() => window.location.reload()}>Recarregar página</Button>
        <Button variant="outline" asChild><Link to="/">Voltar ao início</Link></Button>
      </div>
    </Card>
  )
}
