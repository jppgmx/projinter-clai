const PARENTESCOS = [
  'Mãe', 'Pai', 'Avó', 'Avô', 'Irmã', 'Irmão', 'Tia', 'Tio',
  'Madrasta', 'Padrasto', 'Responsável legal', 'Outro',
]

export function CampoParentesco({ valor, valorOriginal, erro, aoAlterar }) {
  return (
    <div>
      <label htmlFor="grauParentesco" className="block text-xs font-medium text-clai-ink">
        Grau de parentesco
      </label>
      <select
        id="grauParentesco"
        name="grauParentesco"
        value={valor}
        onChange={(event) => aoAlterar(event.target.value)}
        aria-invalid={Boolean(erro)}
        aria-describedby={erro ? 'erro-grauParentesco' : undefined}
        className="clai-field mt-1"
      >
        <option value="">Selecione o parentesco</option>
        {valorOriginal && !PARENTESCOS.includes(valorOriginal) && (
          <option value={valorOriginal}>{valorOriginal}</option>
        )}
        {PARENTESCOS.map((parentesco) => (
          <option key={parentesco} value={parentesco}>
            {parentesco}
          </option>
        ))}
      </select>
      {erro && (
        <small id="erro-grauParentesco" className="mt-1 block text-xs text-red-700">
          {erro}
        </small>
      )}
    </div>
  )
}
