export function Campo({
  id,
  label,
  tipo = 'input',
  opcoes = [],
  vazio,
  erro,
  dica,
  larga = false,
  className = '',
  'aria-describedby': descrito,
  ...props
}) {
  const erroId = erro ? `${id}-erro` : undefined
  const dicaId = dica ? `${id}-dica` : undefined
  const controle = {
    id,
    name: id,
    'aria-invalid': Boolean(erro),
    'aria-describedby': [descrito, dicaId, erroId].filter(Boolean).join(' ') || undefined,
    className: `clai-field mt-1 ${className}`,
    ...props,
  }

  return (
    <div className={`min-w-0 w-full ${larga ? 'md:col-span-2' : ''}`}>
      <label htmlFor={id} className="clai-label">
        {label}
      </label>
      {tipo === 'textarea' ? (
        <textarea rows={3} {...controle} />
      ) : tipo === 'select' ? (
        <select {...controle}>
          {vazio !== undefined ? <option value="">{vazio}</option> : null}
          {opcoes.map((opcao) => (
            <option key={opcao.valor} value={opcao.valor}>
              {opcao.rotulo}
            </option>
          ))}
        </select>
      ) : (
        <input {...controle} />
      )}
      {dica ? (
        <small id={dicaId} className="mt-1 block text-xs text-clai-text">
          {dica}
        </small>
      ) : null}
      {erro ? (
        <small id={erroId} className="mt-1 block text-xs text-error-text">
          {erro}
        </small>
      ) : null}
    </div>
  )
}
