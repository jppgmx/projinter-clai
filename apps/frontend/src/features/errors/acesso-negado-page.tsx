import { Link } from 'react-router-dom'
import { Card } from '@/shared/components/card'
import { StateMessage } from '@/shared/components/state-message'
import { Button } from '@/shared/components/ui/button'

export function AcessoNegadoPage() {
  return (
    <Card className="mx-auto max-w-xl p-5 sm:p-6">
      <h1 className="clai-title">Acesso negado</h1>
      <StateMessage kind="error" message="Você não tem permissão para acessar esta página." />
      <Button asChild><Link to="/">Voltar ao início</Link></Button>
    </Card>
  )
}
