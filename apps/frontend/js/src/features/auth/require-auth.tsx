import { useQueryClient } from '@tanstack/react-query'
import { useLayoutEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { StateMessage } from '@/shared/components/state-message'
import { consultarSessao, encerrarSessaoLocal, sessaoQueryKey } from './auth-api'

export function RequireAuth() {
  const { key } = useLocation()
  return <SessaoProtegida key={key} />
}

function SessaoProtegida() {
  const queryClient = useQueryClient()
  const [sessao, setSessao] = useState<'verificando' | 'confirmada' | 'invalida'>('verificando')

  useLayoutEffect(() => {
    let verificacao = 0

    async function verificar() {
      const atual = ++verificacao
      try {
        const identidade = await consultarSessao()
        if (atual !== verificacao) return
        queryClient.setQueryData(sessaoQueryKey, identidade)
        setSessao('confirmada')
      } catch {
        if (atual !== verificacao) return
        encerrarSessaoLocal(() => queryClient.clear())
        setSessao('invalida')
      }
    }

    function ocultar() {
      verificacao++
      // O navegador pode preservar o DOM ao sair da página.
      flushSync(() => setSessao('verificando'))
    }

    function restaurar(event: PageTransitionEvent) {
      if (!event.persisted) return
      ocultar()
      void verificar()
    }

    window.addEventListener('pagehide', ocultar)
    window.addEventListener('pageshow', restaurar)
    void verificar()
    return () => {
      verificacao++
      window.removeEventListener('pagehide', ocultar)
      window.removeEventListener('pageshow', restaurar)
    }
  }, [queryClient])

  if (sessao === 'invalida') return <Navigate to="/login" replace />
  if (sessao === 'verificando') return <StateMessage kind="loading" message="Verificando sessão…" />
  return <Outlet />
}
