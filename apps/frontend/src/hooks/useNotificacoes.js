import { useMemo, useSyncExternalStore } from 'react'
import { getEstado, subscribe } from '@/services/notificacoesFake'
export function useNotificacoes(matricula) {
  const estado = useSyncExternalStore(subscribe, getEstado)

  return useMemo(() => {
    const lidos = new Set(estado.lidos[matricula] ?? [])
    const avisos = estado.avisos.map((aviso) => ({ ...aviso, lida: lidos.has(aviso.id) }))
    return { avisos, naoLidas: avisos.filter((aviso) => !aviso.lida).length }
  }, [estado, matricula])
}