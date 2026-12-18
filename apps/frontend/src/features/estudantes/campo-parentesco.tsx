const parentescos = [
  'Mãe', 'Pai', 'Avó', 'Avô', 'Irmã', 'Irmão', 'Tia', 'Tio',
  'Madrasta', 'Padrasto', 'Responsável legal', 'Outro',
]

interface CampoParentescoProps {
  valor: string
  valorOriginal?: string | null
  erro?: string
  aoAlterar: (valor: string) => void
}

export function CampoParentesco({ valor, valorOriginal, erro, aoAlterar }: CampoParentescoProps) {
  return (
    <div>
      <label htmlFor="grauParentesco" className="block text-xs font-medium text-clai-ink">
        Grau de parentesco
      </label>
      <select
        id="grauParentesco"
        name="grauParentesco"
        value={valor}
        onChange={(e) => aoAlterar(e.target.value)}
        aria-invalid={Boolean(erro)}
        aria-describedby={erro ? 'erro-grauParentesco' : undefined}
        className="clai-field mt-1"
      >
        <option value="">Selecione o parentesco</option>
        {valorOriginal && !parentescos.includes(valorOriginal) && (
          <option value={valorOriginal}>{valorOriginal}</option>
        )}
        {parentescos.map((parentesco) => (
          <option key={parentesco} value={parentesco}>{parentesco}</option>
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
