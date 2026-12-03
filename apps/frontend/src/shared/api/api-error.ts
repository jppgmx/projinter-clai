/** Tipo unico de erro do front. */
export class ApiError extends Error {
  readonly status: number | null
  /** Erros por campo devolvidos pelo Spring em 400: { campo: mensagem } */
  readonly campos?: Record<string, string>

  constructor(message: string, status: number | null, campos?: Record<string, string>) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.campos = campos
  }
}

export function acessoNegado(erro: unknown): boolean {
  return erro instanceof ApiError && erro.status === 403
}
