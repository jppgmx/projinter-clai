import { Link } from 'react-router-dom'
import { Card } from '@/components/card'
import { linkVoltar, tituloSecao } from '@/styles/admin'

export function NaoEncontrada() {
  return (
    <Card variant="admin" className="max-w-xl space-y-2 p-6">
      <h1 className={tituloSecao}>Página não encontrada</h1>
      <p className="text-sm text-admin-texto-suave">O endereço acessado não existe ou foi movido.</p>
      <Link to="/" className={linkVoltar}>← Voltar ao início</Link>
    </Card>
  )
}
