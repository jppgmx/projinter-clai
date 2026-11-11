export function guardarToken(token: string): void
export function removerToken(): void
export function aoInvalidarSessao(ouvinte: () => void): () => void
export class RespostaInesperada extends Error {}
export function requisitarApi(
  base: string,
  caminho: string,
  init?: RequestInit,
  formato?: 'json' | 'binario',
  autenticado?: boolean,
): Promise<Response>
