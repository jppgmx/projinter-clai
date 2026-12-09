import { Link } from 'react-router-dom'
import { Card } from '@/components/card'
import { StateMessage } from '@/components/state-message'
import { Button } from '@/components/ui/button'

export function AcessoNegado() {
  return (
    <Card variant="admin" className="max-w-xl p-6">
      <h1 className="text-base font-bold text-admin-texto">Acesso negado</h1>
      <StateMessage kind="error" message="Você não tem permissão para acessar esta página." />
      <Button className="border-admin-azul/20 bg-admin-fundo text-admin-azul hover:bg-admin-azul-suave hover:text-admin-azul hover:underline" asChild><Link to="/">Voltar ao início</Link></Button>
    </Card>
  )
}
