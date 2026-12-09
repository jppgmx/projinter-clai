// Simula a latência da API. Remover quando o backend estiver ligado.
export const atraso = <T>(valor: T) =>
  new Promise<T>((resolve) => setTimeout(() => resolve(structuredClone(valor)), 250))

export const falha = (mensagem: string) =>
  new Promise<never>((_, reject) => setTimeout(() => reject(new Error(mensagem)), 250))
