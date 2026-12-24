const ESTILOS = {
  neutro: 'bg-clai-subtle text-clai-text',
  sucesso: 'border border-green-300 bg-green-50 text-green-900',
  erro: 'border border-red-300 bg-red-50 text-red-900',
}
export function MensagemStatus({ tipo = 'neutro', children, className = '' }) {
  return (
    <p
      role={tipo === 'erro' ? 'alert' : 'status'}
      aria-live="polite"
      className={`rounded-lg px-4 py-3 text-sm ${ESTILOS[tipo]} ${className}`}
    >
      {children}
    </p>
  )
}
