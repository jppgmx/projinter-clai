import { useQueryClient } from '@tanstack/react-query'
import { useLayoutEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { StateMessage } from '@/shared/components/state-message'
import { ApiError } from '@/shared/api/api-error'
import { aoInvalidarSessao } from '../../../auth-http.js'
import { consultarSessao, encerrarSessaoLocal, sessaoQueryKey } from './auth-api'

export function RequireAuth() {
  const { key } = useLocation()
  return <SessaoProtegida key={key} />
}

function SessaoProtegida() {
  const queryClient = useQueryClient()
  const [sessao, setSessao] = useState<'verificando' | 'confirmada' | 'invalida' | 'erro'>('verificando')
  const [mensagem, setMensagem] = useState('')
  const [tentativa, setTentativa] = useState(0)

  useLayoutEffect(() => {
    let verificacao = 0

    async function verificar() {
      const atual = ++verificacao
      try {
        const identidade = await consultarSessao()
        if (atual !== verificacao) return
        queryClient.setQueryData(sessaoQueryKey, identidade)
        setSessao('confirmada')
      } catch (error) {
        if (atual !== verificacao) return
        if (error instanceof ApiError && error.status === 401) {
          invalidar()
        } else {
          setMensagem(error instanceof Error ? error.message : 'Não foi possível verificar a sessão.')
          setSessao('erro')
        }
      }
    }

    function invalidar() {
      verificacao++
      encerrarSessaoLocal(() => queryClient.clear())
      flushSync(() => setSessao('invalida'))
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

    function revalidar() {
      ocultar()
      void verificar()
    }

    const removerOuvinte = aoInvalidarSessao(invalidar)
    window.addEventListener('pagehide', ocultar)
    window.addEventListener('pageshow', restaurar)
    window.addEventListener('focus', revalidar)
    void verificar()
    return () => {
      verificacao++
      window.removeEventListener('pagehide', ocultar)
      window.removeEventListener('pageshow', restaurar)
      window.removeEventListener('focus', revalidar)
      removerOuvinte()
    }
  }, [queryClient, tentativa])

  if (sessao === 'invalida') return <Navigate to="/login" replace />
  if (sessao === 'verificando') return <StateMessage kind="loading" message="Verificando sessão…" />
  if (sessao === 'erro') return (
    <main className="mx-auto max-w-md space-y-4 p-6">
      <StateMessage kind="error" message={mensagem} />
      <button type="button" className="underline" onClick={() => {
        setSessao('verificando')
        setTentativa(valor => valor + 1)
      }}>Tentar novamente</button>
    </main>
  )
  return <Outlet />
}
