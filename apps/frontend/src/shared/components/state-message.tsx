interface StateMessageProps {
  kind: 'loading' | 'empty' | 'error'
  message?: string
  compact?: boolean
}

const defaults = {
  loading: 'Carregando...',
  empty: 'Nada por aqui ainda.',
  error: 'Não foi possível carregar os dados.',
} as const

/** Estados de carregamento, vazio e erro (obrigatorios em toda tela que busca dados). */
export function StateMessage({ kind, message, compact = false }: StateMessageProps) {
  return (
    <p
      role={kind === 'error' ? 'alert' : 'status'}
      className={`wrap-anywhere leading-relaxed ${compact ? 'px-3 py-2 text-sm' : 'px-4 py-4 text-base'} ${kind === 'error' ? 'text-red-700' : 'text-gray-600'}`}
    >
      {message ?? defaults[kind]}
    </p>
  )
}
