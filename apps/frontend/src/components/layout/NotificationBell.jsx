import { Bell, CheckCheck } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { useNotificacoes } from '@/hooks/useNotificacoes'
import { marcarComoLida, marcarTodasComoLidas } from '@/services/notificacoesFake'
import { sessaoAtual } from '@/services/authFake'
const rotulosTipo = {
  URGENTE: { texto: 'Urgente', classe: 'bg-red-100 text-red-800' },
  IMPORTANTE: { texto: 'Importante', classe: 'bg-amber-100 text-amber-900' },
}
export function NotificationBell() {
  const matricula = sessaoAtual()?.matricula ?? ''
  const { avisos, naoLidas } = useNotificacoes(matricula)
  const [aberto, setAberto] = useState(false)
  const raiz = useRef(null)
  const botao = useRef(null)
  const painelId = useId()

  useEffect(() => {
    if (!aberto) return

    function cliqueFora(event) {
      if (!raiz.current?.contains(event.target)) setAberto(false)
    }
    function teclaEsc(event) {
      if (event.key === 'Escape') {
        setAberto(false)
        botao.current?.focus()
      }
    }

    document.addEventListener('mousedown', cliqueFora)
    document.addEventListener('keydown', teclaEsc)
    return () => {
      document.removeEventListener('mousedown', cliqueFora)
      document.removeEventListener('keydown', teclaEsc)
    }
  }, [aberto])

  const rotuloBotao = naoLidas
    ? `Notificações, ${naoLidas} ${naoLidas === 1 ? 'não lida' : 'não lidas'}`
    : 'Notificações'

  return (
    <div ref={raiz} className="relative">
      <button
        ref={botao}
        type="button"
        onClick={() => setAberto((valor) => !valor)}
        aria-expanded={aberto}
        aria-controls={painelId}
        aria-label={rotuloBotao}
        className="relative flex size-9 items-center justify-center rounded-md border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-focus"
      >
        <Bell aria-hidden="true" className="size-4" />
        {naoLidas > 0 && (
          <span
            aria-hidden="true"
            className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-semibold text-white tabular-nums"
          >
            {naoLidas > 9 ? '9+' : naoLidas}
          </span>
        )}
      </button>

      {aberto && (
        <section
          id={painelId}
          aria-label="Lista de notificações"
          className="absolute top-full right-0 z-30 mt-2 flex max-h-[70vh] w-[min(22rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-lg"
        >
          <div className="flex items-center justify-between gap-2 border-b border-neutral-200 px-4 py-3">
            <h2 className="text-sm font-semibold text-neutral-950">Notificações</h2>
            {naoLidas > 0 && (
              <button
                type="button"
                onClick={() => marcarTodasComoLidas(matricula)}
                className="inline-flex items-center gap-1 rounded-sm text-xs font-medium text-indigo-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
              >
                <CheckCheck aria-hidden="true" className="size-3.5" />
                Marcar todas como lidas
              </button>
            )}
          </div>

          {avisos.length === 0 ? (
            <p className="px-4 py-6 text-sm text-neutral-700">Nenhum aviso no momento.</p>
          ) : (
            <ul className="divide-y divide-neutral-200 overflow-y-auto">
              {avisos.map((aviso) => {
                const rotulo = rotulosTipo[aviso.tipo]
                return (
                  <li key={aviso.id}>
                    <button
                      type="button"
                      onClick={() => marcarComoLida(matricula, aviso.id)}
                      className={`flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-neutral-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus ${
                        aviso.lida ? '' : 'bg-indigo-50/50'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`mt-1.5 size-2 shrink-0 rounded-full ${
                          aviso.lida ? 'bg-transparent' : 'bg-indigo-600'
                        }`}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="sr-only">{aviso.lida ? '' : 'Não lida: '}</span>
                        <span className="flex flex-wrap items-center gap-2">
                          <span className={`rounded px-1.5 py-0.5 text-xs font-medium ${rotulo.classe}`}>
                            {rotulo.texto}
                          </span>
                          <time
                            dateTime={aviso.criadoEm}
                            className="text-xs tabular-nums text-neutral-600"
                          >
                            {new Date(aviso.criadoEm).toLocaleString('pt-BR', {
                              dateStyle: 'short',
                              timeStyle: 'short',
                            })}
                          </time>
                        </span>
                        <span className="mt-1.5 block text-sm font-semibold wrap-anywhere text-neutral-950">
                          {aviso.titulo}
                        </span>
                        <span className="mt-0.5 block text-sm wrap-anywhere text-neutral-700">
                          {aviso.mensagem}
                        </span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      )}
    </div>
  )
}