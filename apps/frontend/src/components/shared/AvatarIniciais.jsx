import { iniciais } from '@/lib/iniciais'
export function AvatarIniciais({ nome }){return(<span aria-hidden="true" className="clai-avatar">{iniciais(nome)}</span>)}