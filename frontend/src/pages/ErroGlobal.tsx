import { Link } from 'react-router-dom'
import { Card } from '@/components/card'
import { StateMessage } from '@/components/state-message'
import { Button } from '@/components/ui/button'

export function ErroGlobal() {
  return (
    <Card variant="admin" className="max-w-xl p-6">
      <h1 className="text-base font-bold text-admin-texto">Erro inesperado</h1>
      <StateMessage kind="error" message="Não foi possível carregar esta página." />
      <div className="flex flex-wrap gap-3">
        <Button className="bg-admin-azul-suave text-admin-azul hover:bg-admin-azul-suave hover:ring-2 hover:ring-admin-azul" type="button" onClick={() => window.location.reload()}>Recarregar página</Button>
        <Button className="border-admin-azul/20 bg-admin-fundo text-admin-azul hover:bg-admin-azul-suave hover:text-admin-azul hover:underline" asChild><Link to="/">Voltar ao início</Link></Button>
      </div>
    </Card>
  )
}
