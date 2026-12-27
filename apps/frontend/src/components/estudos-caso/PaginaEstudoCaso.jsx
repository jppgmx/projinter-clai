import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CardSecao } from '@/components/shared/CardSecao'
import { Campo } from '@/components/shared/Campo'
import { MensagemStatus } from '@/components/shared/MensagemStatus'
import { PageHeader } from '@/components/shared/PageHeader'
import { Button } from '@/components/ui/button'
import { EstudosCasoTable } from '@/components/estudos-caso/EstudosCasoTable'
export function PaginaEstudoCaso({
  titulo,
  descricao,
  acoes,
  modo,
  idAtual,
  rota,
  tituloCard,
  ajuda,
  rotuloCarregar,
  ocupado = false,
  mensagem,
  children,
}) {
  const navigate = useNavigate()
  const [digitado, setDigitado] = useState(null)
  const numero = digitado ?? idAtual ?? ''

  function ir(id) {
    setDigitado(null)
    navigate(rota(id), { replace: true })
  }

  function carregar(evento) {
    evento.preventDefault()
    const id = Number(numero)
    if (!ocupado && Number.isSafeInteger(id) && id >= 1) ir(id)
  }

  return (
    <div className="clai-page">
      <PageHeader titulo={titulo} descricao={descricao} acao={acoes} />

      <EstudosCasoTable
        modo={modo}
        idSelecionado={idAtual}
        onSelecionarEstudo={(id) => {
          if (!ocupado) ir(id)
        }}
      />

      <CardSecao titulo={tituloCard} descricao={ajuda} className="space-y-4">
        <form onSubmit={carregar} className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="sm:w-64">
            <Campo
              id="id-estudo"
              type="number"
              min={1}
              max={2147483647}
              step={1}
              required
              disabled={ocupado}
              label="Número do estudo de caso"
              value={numero}
              onChange={(evento) => setDigitado(evento.target.value)}
            />
          </div>
          <Button type="submit" variant="clai" disabled={ocupado}>
            {rotuloCarregar}
          </Button>
        </form>
        <MensagemStatus>{mensagem}</MensagemStatus>
      </CardSecao>

      {children}
    </div>
  )
}
