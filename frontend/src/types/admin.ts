export type PerfilConta = 'USER' | 'ADMIN'

export interface EdicaoConta {
  role: PerfilConta
  papeisSetoriais: string[]
}

export interface CriacaoConta extends EdicaoConta {
  matricula: string
  senha: string
}

export interface Conta extends EdicaoConta {
  id: number
  matricula: string
  ativa: boolean
}

export interface ContaListada extends Conta {
  ultimoAcessoEm: string | null
}

export interface SessaoConta {
  id: string
  criadaEm: string
  ultimaAtividadeEm: string
  ativa: boolean
}

export interface FiltrosContas {
  busca?: string
  role?: PerfilConta
  ativa?: boolean
  pagina?: number
  tamanho?: number
}

export interface PaginaContas {
  conteudo: ContaListada[]
  pagina: number
  tamanho: number
  total: number
}

export type PainelConta =
  | { tipo: 'criar' }
  | { tipo: 'editar' | 'status' | 'senha' | 'sessoes'; conta: Conta }
