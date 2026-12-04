import { useId, useRef, useState, type FormEvent } from 'react'
import { ApiError } from '@/shared/api/api-error'
import { StateMessage } from '@/shared/components/state-message'
import { Button } from '@/shared/components/ui/button'
import { classeCampo } from './conta-dialog'
import { useRedefinirSenha, type Conta } from './contas-api'
import { DialogoAdmin } from './dialogo-admin'

type Props = { conta: Conta; aoFechar: () => void; restaurarFoco: () => void }

export function RedefinirSenhaDialog({ conta, aoFechar, restaurarFoco }: Props) {
  const [senha, setSenha] = useState('')
  const [confirmacao, setConfirmacao] = useState('')
  const [visivel, setVisivel] = useState(false)
  const [erroLocal, setErroLocal] = useState<{ campo: 'senha' | 'confirmacao'; mensagem: string }>()
  const senhaRef = useRef<HTMLInputElement>(null)
  const confirmacaoRef = useRef<HTMLInputElement>(null)
  const id = useId()
  const mutacao = useRedefinirSenha(conta.id)

  function semSenha(mensagem?: string) {
    return mutacao.variables && mensagem ? mensagem.replaceAll(mutacao.variables, '[oculta]') : mensagem
  }

  const erroSenha = erroLocal?.campo === 'senha' ? erroLocal.mensagem
    : mutacao.error instanceof ApiError ? semSenha(mutacao.error.campos?.novaSenha) : undefined
  const erroConfirmacao = erroLocal?.campo === 'confirmacao' ? erroLocal.mensagem : undefined

  function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (mutacao.isPending) return
    setErroLocal(undefined)
    if (!senha.trim() || senha.length < 8 || new TextEncoder().encode(senha).length > 72) {
      setErroLocal({ campo: 'senha', mensagem: 'Informe uma senha de pelo menos 8 caracteres e até 72 bytes em UTF-8.' })
      senhaRef.current?.focus()
      return
    }
    if (senha !== confirmacao) {
      setErroLocal({ campo: 'confirmacao', mensagem: 'As senhas devem ser iguais.' })
      confirmacaoRef.current?.focus()
      return
    }
    mutacao.mutate(senha, { onSuccess: aoFechar })
  }

  function limparErros() {
    setErroLocal(undefined)
    if (mutacao.isError) mutacao.reset()
  }

  return (
    <DialogoAdmin titulo="Redefinir senha"
      descricao={`Matrícula ${conta.matricula}. A redefinição encerra todas as sessões dessa conta.`}
      ocupado={mutacao.isPending} aoFechar={aoFechar} restaurarFoco={restaurarFoco}>
      <form noValidate onSubmit={salvar} className="mt-4 space-y-4">
        {mutacao.error && <StateMessage kind="error" message={semSenha(mutacao.error.message)} />}
        <fieldset className="space-y-4" disabled={mutacao.isPending}>
          <div className="space-y-1">
            <label htmlFor={`${id}-senha`}>Nova senha</label>
            <input id={`${id}-senha`} ref={senhaRef} type={visivel ? 'text' : 'password'} autoComplete="new-password"
              required minLength={8} className={classeCampo} value={senha} aria-invalid={Boolean(erroSenha)}
              aria-describedby={erroSenha ? `${id}-senha-erro` : `${id}-politica`}
              onChange={(evento) => { setSenha(evento.target.value); limparErros() }} />
            <p id={`${id}-politica`} className="text-sm text-muted-foreground">Mínimo de 8 caracteres.</p>
            {erroSenha && <p id={`${id}-senha-erro`} role="alert" className="text-sm text-destructive">{erroSenha}</p>}
          </div>
          <div className="space-y-1">
            <label htmlFor={`${id}-confirmacao`}>Confirmar nova senha</label>
            <input id={`${id}-confirmacao`} ref={confirmacaoRef} type={visivel ? 'text' : 'password'}
              required autoComplete="new-password" className={classeCampo} value={confirmacao}
              aria-invalid={Boolean(erroConfirmacao)}
              aria-describedby={erroConfirmacao ? `${id}-confirmacao-erro` : undefined}
              onChange={(evento) => { setConfirmacao(evento.target.value); limparErros() }} />
            {erroConfirmacao && (
              <p id={`${id}-confirmacao-erro`} role="alert" className="text-sm text-destructive">{erroConfirmacao}</p>
            )}
          </div>
          <label className="flex w-fit items-center gap-2 text-sm">
            <input type="checkbox" checked={visivel} onChange={(evento) => setVisivel(evento.target.checked)}
              className="size-4 accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" />
            Mostrar senha
          </label>
        </fieldset>
        <div className="flex flex-wrap justify-end gap-2">
          <Button type="button" variant="outline" disabled={mutacao.isPending} onClick={aoFechar}>Cancelar</Button>
          <Button type="submit" disabled={mutacao.isPending}>
            {mutacao.isPending ? 'Redefinindo…' : 'Confirmar redefinição'}
          </Button>
        </div>
      </form>
    </DialogoAdmin>
  )
}
