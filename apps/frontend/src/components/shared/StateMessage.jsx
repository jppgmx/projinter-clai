const defaults = {
  loading: 'Carregando...',
  empty: 'Nada por aqui ainda.',
  error: 'Não foi possível carregar os dados.',
}
export function StateMessage({ kind, message, compact = false }) {
  return (
    <p
      role={kind === 'error' ? 'alert' : 'status'}
      className={`${compact ? 'p-3 text-xs' : 'px-4 py-6 text-sm'} ${kind === 'error' ? 'text-error-text' : 'text-muted-foreground'}`}
    >
      {message ?? defaults[kind]}
    </p>
  )
}
