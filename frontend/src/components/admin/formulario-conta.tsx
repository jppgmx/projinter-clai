import { useId, useState, type FormEvent } from 'react'
import { StateMessage } from '@/components/state-message'
import { Button } from '@/components/ui/button'
import { Campo } from '@/components/ui/campo'
import type { Conta, PerfilConta } from '@/types/admin'
import { criarConta, editarConta, redefinirSenha } from '@/utils/admin-contas'
import { ApiError } from '@/utils/api-client'
import { mensagemAdmin, useEnvioAdmin, validarSenha } from '@/utils/consulta-admin'

const avisoSessoes = 'Esta alteração encerra as sessões da conta.'

export function FormularioConta({ conta, propria, aoSalvar, aoFechar }: {
  conta?: Conta
  propria: boolean
  aoSalvar: () => void
  aoFechar: () => void
}) {
  const id = useId()
  const [perfil, setPerfil] = useState<PerfilConta>(conta?.role ?? 'USER')
  const [papeis, setPapeis] = useState([...new Set(conta?.papeisSetoriais)])
  const [novoPapel, setNovoPapel] = useState('')
  const [erroPapel, setErroPapel] = useState('')
  const [erroSenha, setErroSenha] = useState('')
  const [erroMatricula, setErroMatricula] = useState('')
  const { enviar, ocupado, erro } = useEnvioAdmin(conta?.id)
  const campos = erro instanceof ApiError ? erro.campos : undefined
  const erroSetorial = erroPapel || Object.entries(campos ?? {}).find(([chave]) => chave.startsWith('papeisSetoriais'))?.[1]

  function adicionar() {
    const papel = novoPapel.trim()
    if (!papel || papeis.includes(papel)) {
      setErroPapel(papel ? 'Esse papel já foi adicionado.' : 'Informe um papel setorial.')
      return
    }
    setPapeis([...papeis, papel])
    setNovoPapel('')
    setErroPapel('')
  }

  function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (ocupado) return
    if (!papeis.length || novoPapel.trim()) {
      setErroPapel(novoPapel.trim() ? 'Adicione o papel digitado antes de salvar.' : 'Adicione pelo menos um papel setorial.')
      return
    }
    const dados = { role: propria ? 'ADMIN' as const : perfil, papeisSetoriais: papeis }
    if (conta) {
      void enviar(() => editarConta(conta.id, dados), aoSalvar)
      return
    }
    const formulario = evento.currentTarget
    const matricula = String(new FormData(formulario).get('matricula')).trim()
    const campoSenha = formulario.elements.namedItem('senha') as HTMLInputElement
    const senha = campoSenha.value
    const problemaSenha = validarSenha(senha)
    setErroSenha(problemaSenha ?? '')
    setErroMatricula(matricula ? '' : 'Informe a matrícula.')
    if (!matricula || problemaSenha) return
    campoSenha.value = ''
    void enviar(() => criarConta({ ...dados, matricula, senha }), aoSalvar)
  }

  return (
    <form onSubmit={salvar} className="space-y-2">
      {conta && <p>{propria ? 'Sua sessão será encerrada ao salvar os próprios papéis setoriais.' : avisoSessoes}</p>}
      {erro && <StateMessage kind="error" compact message={mensagemAdmin(erro)} />}
      <fieldset disabled={ocupado} className="space-y-2">
        {!conta && (
          <>
            <Campo id={`${id}-matricula`} label="Matrícula" name="matricula" maxLength={30} required erro={erroMatricula || campos?.matricula} />
            <Campo id={`${id}-senha`} label="Senha" name="senha" type="password" autoComplete="new-password" required
              erro={erroSenha || campos?.senha} />
          </>
        )}
        <label className="block text-xs font-medium">
          Perfil
          <select className="clai-field mt-1" value={perfil} disabled={propria} onChange={(e) => setPerfil(e.target.value as PerfilConta)}
            aria-invalid={Boolean(campos?.role)} aria-describedby={campos?.role ? `${id}-perfil-erro` : undefined}>
            <option value="USER">USER</option>
            <option value="ADMIN">ADMIN</option>
          </select>
        </label>
        {campos?.role && <small id={`${id}-perfil-erro`} role="alert" className="mt-1 block text-xs text-red-700">{campos.role}</small>}
        <Campo id={`${id}-papel`} label="Papéis setoriais" value={novoPapel} erro={erroSetorial}
          onChange={(e) => { setNovoPapel(e.target.value); setErroPapel('') }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
              e.preventDefault()
              adicionar()
            }
          }} />
        <Button type="button" variant="clai-outline" onClick={adicionar}>Adicionar papel</Button>
        {papeis.length > 0 && (
          <ul className="space-y-2">
            {papeis.map((papel) => (
              <li key={papel} className="flex flex-wrap items-center justify-between gap-4">
                {papel}
                <Button type="button" variant="clai-outline" aria-label={`Remover ${papel}`}
                  onClick={() => setPapeis(papeis.filter((item) => item !== papel))}>Remover</Button>
              </li>
            ))}
          </ul>
        )}
      </fieldset>
      <BotoesEnvio ocupado={ocupado} aoFechar={aoFechar} />
    </form>
  )
}

export function FormularioSenha({ conta, aoSalvar, aoFechar }: { conta: Conta; aoSalvar: () => void; aoFechar: () => void }) {
  const id = useId()
  const [validacao, setValidacao] = useState<{ senha?: string; confirmacao?: string }>({})
  const { enviar, ocupado, erro } = useEnvioAdmin(conta.id)
  const campos = erro instanceof ApiError ? erro.campos : undefined

  function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (ocupado) return
    const formulario = evento.currentTarget
    const dados = new FormData(formulario)
    const senha = String(dados.get('novaSenha'))
    const problemaSenha = validarSenha(senha)
    const confirmacao = senha !== dados.get('confirmacao') ? 'As senhas devem ser iguais.' : undefined
    setValidacao({ senha: problemaSenha, confirmacao })
    if (problemaSenha || confirmacao) return
    formulario.reset()
    void enviar(() => redefinirSenha(conta.id, senha), aoSalvar)
  }

  return (
    <form onSubmit={salvar} className="space-y-2">
      <p>{avisoSessoes}</p>
      {erro && <StateMessage kind="error" compact message={mensagemAdmin(erro)} />}
      <fieldset disabled={ocupado} className="space-y-2">
        <Campo id={`${id}-nova-senha`} label="Nova senha" name="novaSenha" type="password" autoComplete="new-password" required
          erro={validacao.senha || campos?.novaSenha} />
        <Campo id={`${id}-confirmacao`} label="Confirmar senha" name="confirmacao" type="password" autoComplete="new-password" required
          erro={validacao.confirmacao} />
      </fieldset>
      <BotoesEnvio ocupado={ocupado} aoFechar={aoFechar} />
    </form>
  )
}

function BotoesEnvio({ ocupado, aoFechar }: { ocupado: boolean; aoFechar: () => void }) {
  return (
    <div className="flex flex-wrap gap-3">
      <Button type="submit" variant="clai" disabled={ocupado}>{ocupado ? 'Salvando…' : 'Salvar'}</Button>
      <Button type="button" variant="clai-outline" disabled={ocupado} onClick={aoFechar}>Cancelar</Button>
    </div>
  )
}
