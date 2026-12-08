import { queryOptions, useQueryClient } from '@tanstack/react-query'
import { useRef, useState } from 'react'
import type { FiltrosContas } from '@/types/admin'
import { listarContas } from '@/utils/admin-contas'
import { ApiError } from '@/utils/api-client'

const chaveContas = ['admin', 'contas'] as const
export const chaveSessoes = (id: number) => ['admin', 'sessoes', id] as const

export const consultaContas = (filtros: FiltrosContas) => queryOptions({
  queryKey: [...chaveContas, filtros],
  queryFn: ({ signal }) => listarContas(filtros, signal),
  retry: false,
  throwOnError: false,
})

export function mensagemAdmin(erro: Error) {
  return erro instanceof ApiError && erro.status === 404
    ? 'Gestão de contas indisponível neste ambiente'
    : erro.message
}

export function validarSenha(senha: string) {
  if ([...senha].length < 8 || new TextEncoder().encode(senha).length > 72) {
    return 'Informe uma senha com pelo menos 8 caracteres e no máximo 72 bytes.'
  }
}

export function formatarAcesso(iso: string) {
  return new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
}

// A operação fica local ao formulário, sem armazenar senhas no cache de mutações.
export function useEnvioAdmin(id?: number) {
  const cliente = useQueryClient()
  const enviando = useRef(false)
  const [ocupado, setOcupado] = useState(false)
  const [erro, setErro] = useState<Error | null>(null)

  async function enviar(operacao: () => Promise<unknown>, aoSalvar: () => void) {
    if (enviando.current) return
    enviando.current = true
    setOcupado(true)
    setErro(null)
    try {
      await operacao()
      await Promise.all([
        cliente.invalidateQueries({ queryKey: chaveContas }),
        id === undefined ? undefined : cliente.invalidateQueries({ queryKey: chaveSessoes(id) }),
      ])
      aoSalvar()
    } catch (falha) {
      setErro(falha instanceof Error ? falha : new Error('Não foi possível concluir a operação.'))
    } finally {
      enviando.current = false
      setOcupado(false)
    }
  }

  return { enviar, ocupado, erro }
}
