/**
 * Converte o valor salvo para o formato do input type="date" (AAAA-MM-DD).
 * Cadastros antigos são texto livre, como "15/04/2005 (21 anos)".
 * Devolve '' quando não há uma data válida no início do texto.
 */
export function dataParaInput(valor = '') {
  const br = /^(\d{1,2})\/(\d{1,2})\/(\d{4})\b/.exec(valor)
  const iso = br
    ? `${br[3]}-${br[2].padStart(2, '0')}-${br[1].padStart(2, '0')}`
    : (/^\d{4}-\d{2}-\d{2}\b/.exec(valor)?.[0] ?? '')
  const data = new Date(`${iso}T00:00:00Z`)
  return !Number.isNaN(data.getTime()) && data.toISOString().startsWith(iso) ? iso : ''
}
