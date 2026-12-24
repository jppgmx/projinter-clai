import { useRef, useState } from 'react'
import { Campo } from '@/components/shared/Campo'
import { StateMessage } from '@/components/shared/StateMessage'
import { DialogoAdmin } from '@/components/admin/DialogoAdmin'
import { Button } from '@/components/ui/button'
import { ApiError } from '@/services/apiError'
import { useMutacoesContas } from '@/services/contasService'

const PERFIS = [{ valor: 'USER', rotulo: 'USER' },{ valor: 'ADMIN', rotulo: 'ADMIN' },]
export function ContaDialog({ acao, aoFechar, restaurarFoco }) {
  const mutacoes = useMutacoesContas()
  const inicial = acao.tipo === 'criar' ? undefined : acao.conta
  const [matricula, setMatricula] = useState('')
  const [senha, setSenha] = useState('')
  const [role, setRole] = useState(inicial?.role ?? 'USER')
  const [papeis, setPapeis] = useState(inicial?.papeisSetoriais ?? [])
  const [novoPapel, setNovoPapel] = useState('')
  const [erroPapel, setErroPapel] = useState('')
  const campoPapel = useRef(null)
  const editar = acao.tipo === 'editar'
  const status = acao.tipo === 'status'
  const mutacao = status
    ? acao.conta.ativa ? mutacoes.desativar : mutacoes.ativar
    : editar ? mutacoes.editar : mutacoes.criar
  const { error, isPending } = mutacao
  const campos = error instanceof ApiError ? (error.campos ?? {}) : {}
  const erroPapeis =
    erroPapel || Object.entries(campos).find(([campo]) => campo.startsWith('papeisSetoriais'))?.[1]
  const titulo = status ? (acao.conta.ativa ? 'Desativar conta' : 'Ativar conta') : editar ? 'Editar conta' : 'Criar conta'
  const descricao = status
    ? `Confirma ${acao.conta.ativa ? 'desativar' : 'ativar'} a conta de matrícula ${acao.conta.matricula}?`
    : editar ? `Matrícula ${acao.conta.matricula}` : 'Preencha os dados da nova conta.'

  function adicionarPapel() {
    const papel = novoPapel.trim()
    if (!papel) {
      setErroPapel('Informe um papel setorial.')
    } else {
      setPapeis([...papeis, papel])
      setNovoPapel('')
      setErroPapel('')
    }
    campoPapel.current?.focus()
  }

  function salvar(evento) {
    evento.preventDefault()
    if (isPending) return
    const opcoes = { onSuccess: aoFechar }
    if (status) {
      mutacao.mutate(acao.conta.id, opcoes)
      return
    }
    if (!papeis.length) {
      setErroPapel('Adicione pelo menos um papel setorial.')
      campoPapel.current?.focus()
      return
    }
    const dados = { role, papeisSetoriais: papeis }
    if (editar) mutacoes.editar.mutate({ id: acao.conta.id, dados }, opcoes)
    else mutacoes.criar.mutate({ ...dados, matricula: matricula.trim(), senha }, opcoes)
  }

  return (
    <DialogoAdmin
      titulo={titulo}
      descricao={descricao}
      ocupado={isPending}
      aoFechar={aoFechar}
      restaurarFoco={restaurarFoco}
    >
      <form onSubmit={salvar} className="mt-5 space-y-4">
        {error && <StateMessage kind="error" message={error.message} />}
        {!status && (
          <fieldset disabled={isPending} className="space-y-4">
            {!editar && (
              <>
                <Campo
                  id="conta-matricula"
                  label="Matrícula"
                  required
                  maxLength={30}
                  value={matricula}
                  erro={campos.matricula}
                  onChange={(evento) => setMatricula(evento.target.value)}
                />
                <Campo
                  id="conta-senha"
                  label="Senha (mínimo de 8 caracteres)"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={senha}
                  erro={campos.senha}
                  onChange={(evento) => setSenha(evento.target.value)}
                />
              </>
            )}
            <Campo
              tipo="select"
              id="conta-role"
              label="Perfil"
              opcoes={PERFIS}
              value={role}
              erro={campos.role}
              onChange={(evento) => setRole(evento.target.value)}
            />
            <div className="space-y-2">
              <Campo
                ref={campoPapel}
                id="conta-papeis"
                label="Papéis setoriais"
                value={novoPapel}
                erro={erroPapeis}
                onChange={(evento) => {
                  setNovoPapel(evento.target.value)
                  setErroPapel('')
                }}
                onKeyDown={(evento) => {
                  if (evento.key === 'Enter' && !evento.nativeEvent.isComposing) {
                    evento.preventDefault()
                    adicionarPapel()
                  }
                }}
              />
              <Button type="button" variant="clai-outline" onClick={adicionarPapel}>
                Adicionar papel
              </Button>
              {papeis.length > 0 && (
                <ul className="space-y-1">
                  {papeis.map((papel, indice) => (
                    <li
                      key={`${indice}-${papel}`}
                      className="flex items-center justify-between gap-2 rounded-lg bg-clai-subtle px-3 py-1"
                    >
                      <span className="wrap-anywhere text-sm">{papel}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        aria-label={`Remover ${papel}`}
                        onClick={() => {
                          setPapeis(papeis.filter((_, posicao) => posicao !== indice))
                          campoPapel.current?.focus()
                        }}
                      >
                        Remover
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </fieldset>
        )}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="clai-outline" disabled={isPending} onClick={aoFechar}>
            Cancelar
          </Button>
          <Button
            type="submit"
            disabled={isPending}
            variant={status && acao.conta.ativa ? 'destructive' : 'clai'}
          >
            {isPending ? 'Salvando…' : status ? 'Confirmar' : 'Salvar'}
          </Button>
        </div>
      </form>
    </DialogoAdmin>
  )
}
