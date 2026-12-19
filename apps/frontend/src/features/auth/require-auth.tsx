import { useQueryClient } from '@tanstack/react-query'
import { useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { ApiError } from '@/shared/api/api-error'
import { aoInvalidarSessao, possuiToken } from '@/shared/api/auth-http'
import { StateMessage } from '@/shared/components/state-message'
import { consultarSessao, encerrarSessaoLocal, sessaoQueryKey } from './auth-api'

export function RequireAuth() {
  const { key } = useLocation()
  return <SessaoProtegida key={key} />
}

function SessaoProtegida() {
  const queryClient = useQueryClient()
  const [sessao, setSessao] = useState<'verificando' | 'confirmada' | 'invalida' | 'expirada' | 'erro'>('verificando')
  const [usuarioId, setUsuarioId] = useState<number | null>(null)
  const [mensagem, setMensagem] = useState('')
  const [tentativa, setTentativa] = useState(0)
  const tinhaSessaoOuToken = useRef(possuiToken())

  useLayoutEffect(() => {
    let verificacao = 0

    async function verificar(automatica = false) {
      const atual = ++verificacao
      if (possuiToken()) {
        tinhaSessaoOuToken.current = true
      }
      try {
        const identidade = await consultarSessao(automatica)
        if (atual !== verificacao) return
        tinhaSessaoOuToken.current = true
        queryClient.setQueryData(sessaoQueryKey, identidade)
        setUsuarioId(identidade.id)
        setSessao('confirmada')
      } catch (error) {
        if (atual !== verificacao) return
        if (error instanceof ApiError && error.status === 401) {
          invalidar(tinhaSessaoOuToken.current)
        } else {
          setMensagem(error instanceof Error ? error.message : 'Não foi possível verificar a sessão.')
          setSessao('erro')
        }
      }
    }

    function invalidar(foiExpiracao = true) {
      verificacao++
      encerrarSessaoLocal(() => queryClient.clear())
      flushSync(() => setSessao(foiExpiracao ? 'expirada' : 'invalida'))
    }

    function ocultar() {
      verificacao++
      flushSync(() => setSessao('verificando'))
    }

    function restaurar(event: PageTransitionEvent) {
      if (!event.persisted) return
      ocultar()
      void verificar(true)
    }

    function revalidar() {
      // O foco apenas revalida a sessão, sem interromper a edição em andamento.
      void verificar(true)
    }

    const removerOuvinte = aoInvalidarSessao(() => invalidar(true))
    window.addEventListener('pagehide', ocultar)
    window.addEventListener('pageshow', restaurar)
    window.addEventListener('focus', revalidar)
    void verificar(false)
    return () => {
      verificacao++
      window.removeEventListener('pagehide', ocultar)
      window.removeEventListener('pageshow', restaurar)
      window.removeEventListener('focus', revalidar)
      removerOuvinte()
    }
  }, [queryClient, tentativa])

  if (sessao === 'expirada') return <Navigate to="/login?sessao=expirada" replace />
  if (sessao === 'invalida') return <Navigate to="/login" replace />
  return (
    <>
      {usuarioId !== null && (
        <div
          key={usuarioId}
          hidden={sessao !== 'confirmada'}
          className={sessao === 'confirmada' ? 'contents' : undefined}
        >
          <Outlet />
        </div>
      )}
      {sessao === 'verificando' && <StateMessage kind="loading" message="Verificando sessão…" />}
      {sessao === 'erro' && (
        <main className="mx-auto max-w-md space-y-4 p-6">
          <StateMessage kind="error" message={mensagem} />
          <button
            type="button"
            className="underline"
            onClick={() => {
              setSessao('verificando')
              setTentativa((valor) => valor + 1)
            }}
          >
            Tentar novamente
          </button>
        </main>
      )}
    </>
  )
}
