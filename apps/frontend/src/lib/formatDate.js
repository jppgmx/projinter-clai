const dateFormatter = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
})
/** Formata como dd/mm/aaaa. */
export function formatDate(date) {
  return dateFormatter.format(date)
}
const dateTimeFormatter = new Intl.DateTimeFormat('pt-BR', {
  dateStyle: 'short',
  timeStyle: 'short',
})
export function formatDateTime(iso) {
  return dateTimeFormatter.format(new Date(iso))
}
