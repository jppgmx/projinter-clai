export const avisoLogout: string
export function encerrarSessaoLocal(limparCache?: () => void): void
export function criarLogout(
  baseApi: string,
  limparCache: () => void,
  substituirPagina: (url: string) => void,
): () => Promise<void>
