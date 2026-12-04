import { useId, useRef, useState, type FormEvent } from 'react'
import { ApiError } from '@/shared/api/api-error'
import { StateMessage } from '@/shared/components/state-message'
import { Button } from '@/shared/components/ui/button'
import { type Conta, type Perfil, useMutacoesContas } from './contas-api'
import { DialogoAdmin } from './dialogo-admin'

export const classeCampo =
  'min-h-11 w-full rounded-lg border border-input bg-background px-3 py-2 text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-invalid:border-destructive'

export type AcaoConta =
  | { tipo: 'criar' }
  | { tipo: 'editar' | 'status'; conta: Conta }

type Props = {
  acao: AcaoConta
  aoFechar: () => void
  restaurarFoco: () => void
}

export function ContaDialog({ acao, aoFechar, restaurarFoco }: Props) {
  const mutacoes = useMutacoesContas()
  const inicial = acao.tipo === 'criar' ? undefined : acao.conta
  const [matricula, setMatricula] = useState('')
  const [senha, setSenha] = useState('')
  const [role, setRole] = useState<Perfil>(inicial?.role ?? 'USER')
  const [papeis, setPapeis] = useState(inicial?.papeisSetoriais ?? [])
  const [novoPapel, setNovoPapel] = useState('')
  const [erroPapel, setErroPapel] = useState('')
  const campoPapel = useRef<HTMLInputElement>(null)
  const prefixo = useId()
  const mutacao = acao.tipo === 'criar' ? mutacoes.criar
    : acao.tipo === 'editar' ? mutacoes.editar
    : acao.conta.ativa ? mutacoes.desativar : mutacoes.ativar
  const { error, isPending } = mutacao
  const campos = error instanceof ApiError ? error.campos ?? {} : {}
  const erroPapeis = erroPapel || Object.entries(campos).find(([campo]) => campo.startsWith('papeisSetoriais'))?.[1]
  const editar = acao.tipo === 'editar'
  const titulo = acao.tipo === 'status'
    ? acao.conta.ativa ? 'Desativar conta' : 'Ativar conta'
    : editar ? 'Editar conta' : 'Criar conta'

  function adicionarPapel() {
    const papel = novoPapel.trim()
    if (!papel) {
      setErroPapel('Informe um papel setorial.')
      campoPapel.current?.focus()
      return
    }
    setPapeis([...papeis, papel])
    setNovoPapel('')
    setErroPapel('')
    campoPapel.current?.focus()
  }

  function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (isPending) return
    const opcoes = { onSuccess: aoFechar }
    if (acao.tipo === 'status') {
      const alterarStatus = acao.conta.ativa ? mutacoes.desativar : mutacoes.ativar
      alterarStatus.mutate(acao.conta.id, opcoes)
      return
    }
    if (!papeis.length) {
      setErroPapel('Adicione pelo menos um papel setorial.')
      campoPapel.current?.focus()
      return
    }
    const dados = { role, papeisSetoriais: papeis }
    if (acao.tipo === 'criar') {
      mutacoes.criar.mutate({ ...dados, matricula: matricula.trim(), senha }, opcoes)
    } else {
      mutacoes.editar.mutate({ id: acao.conta.id, dados }, opcoes)
    }
  }

  function atributosCampo(nome: string, erro?: string) {
    return {
      id: `${prefixo}-${nome}`,
      'aria-invalid': Boolean(erro),
      'aria-describedby': erro ? `${prefixo}-${nome}-erro` : undefined,
      className: classeCampo,
    }
  }

  function mensagemCampo(nome: string, erro?: string) {
    return erro && <p id={`${prefixo}-${nome}-erro`} className="text-sm text-destructive">{erro}</p>
  }

  return (
    <DialogoAdmin
      titulo={titulo}
      descricao={acao.tipo === 'status'
        ? `Confirma ${acao.conta.ativa ? 'desativar' : 'ativar'} a conta de matrícula ${acao.conta.matricula}?`
        : editar ? `Matrícula ${acao.conta.matricula}` : 'Preencha os dados da nova conta.'}
      ocupado={isPending}
      aoFechar={aoFechar}
      restaurarFoco={restaurarFoco}
    >
      <form onSubmit={salvar} className="mt-5 space-y-4">
        {error && <StateMessage kind="error" message={error.message} />}
        {acao.tipo !== 'status' && (
          <fieldset disabled={isPending} className="space-y-4">
            {!editar && (
              <>
                <div className="space-y-1">
                  <label htmlFor={`${prefixo}-matricula`}>Matrícula</label>
                  <input {...atributosCampo('matricula', campos.matricula)} required maxLength={30}
                    value={matricula} onChange={(evento) => setMatricula(evento.target.value)} />
                  {mensagemCampo('matricula', campos.matricula)}
                </div>
                <div className="space-y-1">
                  <label htmlFor={`${prefixo}-senha`}>Senha (mínimo de 8 caracteres)</label>
                  <input {...atributosCampo('senha', campos.senha)} type="password" autoComplete="new-password"
                    required minLength={8} value={senha} onChange={(evento) => setSenha(evento.target.value)} />
                  {mensagemCampo('senha', campos.senha)}
                </div>
              </>
            )}
            <div className="space-y-1">
              <label htmlFor={`${prefixo}-role`}>Perfil</label>
              <select {...atributosCampo('role', campos.role)} value={role}
                onChange={(evento) => setRole(evento.target.value as Perfil)}>
                <option value="USER">USER</option>
                <option value="ADMIN">ADMIN</option>
              </select>
              {mensagemCampo('role', campos.role)}
            </div>
            <div className="space-y-2">
              <label htmlFor={`${prefixo}-papeis`}>Papéis setoriais</label>
              <div className="flex items-center gap-2">
                <input {...atributosCampo('papeis', erroPapeis)} ref={campoPapel} value={novoPapel}
                  onChange={(evento) => { setNovoPapel(evento.target.value); setErroPapel('') }}
                  onKeyDown={(evento) => {
                    if (evento.key === 'Enter' && !evento.nativeEvent.isComposing) {
                      evento.preventDefault()
                      adicionarPapel()
                    }
                  }} />
                <Button type="button" variant="outline" onClick={adicionarPapel}>Adicionar</Button>
              </div>
              {mensagemCampo('papeis', erroPapeis)}
              {papeis.length > 0 && (
                <ul className="space-y-1">
                  {papeis.map((papel, indice) => (
                    <li key={`${indice}-${papel}`} className="flex items-center justify-between gap-2 rounded-lg bg-muted px-3 py-1">
                      <span className="wrap-anywhere">{papel}</span>
                      <Button type="button" variant="ghost" aria-label={`Remover ${papel}`}
                        onClick={() => {
                          setPapeis(papeis.filter((_, posicao) => posicao !== indice))
                          campoPapel.current?.focus()
                        }}>Remover</Button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </fieldset>
        )}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" disabled={isPending} onClick={aoFechar}>Cancelar</Button>
          <Button type="submit" disabled={isPending} variant={acao.tipo === 'status' && acao.conta.ativa ? 'destructive' : 'default'}>
            {isPending ? 'Salvando…' : acao.tipo === 'status' ? 'Confirmar' : 'Salvar'}
          </Button>
        </div>
      </form>
    </DialogoAdmin>
  )
}
