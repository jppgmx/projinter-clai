import { Send } from 'lucide-react'
import { useState } from 'react'
import { notificar } from '@/lib/notificar'
import { Campo } from '@/components/shared/Campo'
import { CardSecao } from '@/components/shared/CardSecao'
import { PageHeader } from '@/components/shared/PageHeader'
import { useSessao } from '@/services/authService'
import { enviarAviso, TIPOS_AVISO } from '@/services/notificacoesFake'

const TITULO_MAX = 80
const MENSAGEM_MAX = 500

const rotulosTipo = {
  URGENTE: 'Urgente: aparece em vermelho e deve ser lido logo',
  IMPORTANTE: 'Importante: aviso geral para todos os usuários',
}

export function AvisoAdminPage() {
  const sessao = useSessao()
  const [titulo, setTitulo] = useState('')
  const [mensagem, setMensagem] = useState('')
  const [tipo, setTipo] = useState('IMPORTANTE')
  const [enviando, setEnviando] = useState(false)

  if (sessao?.role !== 'ADMIN') {
    return (
      <div className="clai-page">
        <PageHeader titulo="Enviar aviso" />
        <CardSecao titulo="Acesso restrito">
          <p className="text-sm text-clai-text">Somente administradores podem enviar avisos.</p>
        </CardSecao>
      </div>
    )
  }

  async function onSubmit(event) {
    event.preventDefault()
    setEnviando(true)
    try {
      await enviarAviso({ titulo, mensagem, tipo }, sessao.matricula)
      notificar.sucesso('Aviso enviado para todos os usuários.')
      setTitulo('')
      setMensagem('')
      setTipo('IMPORTANTE')
    } catch (erro) {
      notificar.erro(erro.message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="clai-page">
      <PageHeader
        titulo="Enviar aviso"
        descricao="O aviso aparece no sino de notificações de todos os usuários."
      />

      <CardSecao titulo="Novo aviso">
        <form onSubmit={onSubmit} className="grid gap-5 md:grid-cols-2">
          <Campo
            tipo="select"
            id="aviso-tipo"
            label="Tipo"
            opcoes={TIPOS_AVISO.map((valor) => ({ valor, rotulo: rotulosTipo[valor] }))}
            value={tipo}
            onChange={(event) => setTipo(event.target.value)}
          />
          <Campo
            id="aviso-titulo"
            label="Título *"
            required
            maxLength={TITULO_MAX}
            value={titulo}
            dica={`${titulo.length}/${TITULO_MAX}`}
            onChange={(event) => setTitulo(event.target.value)}
          />
          <Campo
            tipo="textarea"
            rows={4}
            id="aviso-mensagem"
            larga
            label="Mensagem *"
            required
            maxLength={MENSAGEM_MAX}
            value={mensagem}
            dica={`${mensagem.length}/${MENSAGEM_MAX}`}
            onChange={(event) => setMensagem(event.target.value)}
          />
          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={enviando}
              className="clai-btn-primary gap-2 disabled:cursor-wait disabled:opacity-70"
            >
              <Send aria-hidden="true" className="size-4" />
              {enviando ? 'Enviando…' : 'Enviar aviso'}
            </button>
          </div>
        </form>
      </CardSecao>
    </div>
  )
}
