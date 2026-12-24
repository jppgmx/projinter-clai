/** Tipo único de erro do front. */
export class ApiError extends Error {
  constructor(message, status, campos) {
    super(message)
    this.name = 'ApiError'
    /** Código HTTP (ou null quando a resposta foi inesperada). */
    this.status = status
    /** Erros por campo devolvidos em 400: { campo: mensagem } */
    this.campos = campos
  }
}

export function acessoNegado(erro) {
  return erro instanceof ApiError && erro.status === 403
}
