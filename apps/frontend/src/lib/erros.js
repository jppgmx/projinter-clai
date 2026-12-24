import { ApiError } from '@/services/apiError'

/** Mensagem da API quando houver; senão o texto padrão. */
export function mensagemDeErro(erro, padrao) {
  return erro instanceof ApiError && erro.message ? erro.message : padrao
}

/**
 * Interpreta uma falha ao gravar. Devolve o texto a mostrar e se a tela precisa ser recarregada
 * antes de reenviar (porque o resultado pode ter sido gravado ou o estado mudou).
 * `recarregarSe(status)` diz para quais códigos HTTP é preciso recarregar (padrão: todos menos 400).
 */
export function avaliarFalha(erro, { padrao, confirmar, recarregarSe = (status) => status !== 400 }) {
  const semResposta = !(erro instanceof ApiError) || erro.status === null || erro.status === 0
  if (semResposta) return { texto: confirmar, recarregar: true }
  const recarregar = recarregarSe(erro.status)
  return {
    texto: (erro.message || padrao) + (recarregar ? ' Carregue novamente antes de reenviar.' : ''),
    recarregar,
  }
}
