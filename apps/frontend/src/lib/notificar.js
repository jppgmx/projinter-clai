import { toast } from 'react-toastify'

// Confirmações e avisos gerais de ações do sistema, em toast flutuante.
// Erros de campo continuam junto do campo e não usam este utilitário.
// Sucesso sai mais rápido; erro fica mais tempo para leitura.
const TEMPO_SUCESSO_MS = 3500
const TEMPO_ERRO_MS = 7000

export const notificar = {
  sucesso(texto) {
    return toast.success(texto, {
      autoClose: TEMPO_SUCESSO_MS,
      className: 'clai-toast clai-toast-sucesso',
    })
  },
  erro(texto) {
    return toast.error(texto, {
      autoClose: TEMPO_ERRO_MS,
      className: 'clai-toast clai-toast-erro',
    })
  },
}
