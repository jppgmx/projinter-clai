import { useRef, useState } from 'react'
import { Campo } from '@/components/shared/Campo'
import { StateMessage } from '@/components/shared/StateMessage'
import { DialogoAdmin } from '@/components/admin/DialogoAdmin'
import { Button } from '@/components/ui/button'
import { ApiError } from '@/services/apiError'
import { useRedefinirSenha } from '@/services/contasService'

export function RedefinirSenhaDialog({ conta, aoFechar, restaurarFoco }) {
  const [senha, setSenha] = useState('')
  const [confirmacao, setConfirmacao] = useState('')
  const [visivel, setVisivel] = useState(false)
  const [erroLocal, setErroLocal] = useState()
  const senhaRef = useRef(null)
  const confirmacaoRef = useRef(null)
  const mutacao = useRedefinirSenha(conta.id)
  const semSenha = (mensagem) =>
    mutacao.variables && mensagem ? mensagem.replaceAll(mutacao.variables, '[oculta]') : mensagem
  const erroSenha =
    erroLocal?.campo === 'senha'
      ? erroLocal.mensagem
      : mutacao.error instanceof ApiError
        ? semSenha(mutacao.error.campos?.novaSenha)
        : undefined
  const erroConfirmacao = erroLocal?.campo === 'confirmacao' ? erroLocal.mensagem : undefined

  function salvar(evento) {
    evento.preventDefault()
    if (mutacao.isPending) return
    setErroLocal(undefined)
    if (!senha.trim() || senha.length < 8 || new TextEncoder().encode(senha).length > 72) {
      setErroLocal({
        campo: 'senha',
        mensagem: 'Informe uma senha de pelo menos 8 caracteres e até 72 bytes em UTF-8.',
      })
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
    <DialogoAdmin
      titulo="Redefinir senha"
      descricao={`Matrícula ${conta.matricula}. A redefinição encerra todas as sessões dessa conta.`}
      ocupado={mutacao.isPending}
      aoFechar={aoFechar}
      restaurarFoco={restaurarFoco}
    >
      <form noValidate onSubmit={salvar} className="mt-4 space-y-4">
        {mutacao.error && <StateMessage kind="error" message={semSenha(mutacao.error.message)} />}
        <fieldset className="space-y-4" disabled={mutacao.isPending}>
          <Campo
            ref={senhaRef}
            id="nova-senha"
            label="Nova senha"
            type={visivel ? 'text' : 'password'}
            autoComplete="new-password"
            required
            minLength={8}
            value={senha}
            dica="Mínimo de 8 caracteres."
            erro={erroSenha}
            onChange={(evento) => {
              setSenha(evento.target.value)
              limparErros()
            }}
          />
          <Campo
            ref={confirmacaoRef}
            id="confirmar-senha"
            label="Confirmar nova senha"
            type={visivel ? 'text' : 'password'}
            autoComplete="new-password"
            required
            value={confirmacao}
            erro={erroConfirmacao}
            onChange={(evento) => {
              setConfirmacao(evento.target.value)
              limparErros()
            }}
          />
          <label className="flex w-fit items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={visivel}
              onChange={(evento) => setVisivel(evento.target.checked)}
              className="size-4 accent-clai-active focus-visible:outline-2 focus-visible:outline-offset-2"
            />
            Mostrar senha
          </label>
        </fieldset>
        <div className="flex flex-wrap justify-end gap-2">
          <Button type="button" variant="clai-outline" disabled={mutacao.isPending} onClick={aoFechar}>
            Cancelar
          </Button>
          <Button type="submit" variant="clai" disabled={mutacao.isPending}>
            {mutacao.isPending ? 'Redefinindo…' : 'Confirmar redefinição'}
          </Button>
        </div>
      </form>
    </DialogoAdmin>
  )
}
