import { useQueryClient } from '@tanstack/react-query'
import { useRef, useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ApiError } from '@/shared/api/api-error'
import { Logo } from '@/shared/components/logo'
import { avisoLogout, avisoSessaoExpirada, entrar, sessaoQueryKey } from './auth-api'

const inputClass =
  'w-full rounded border border-neutral-300 bg-white px-3 py-2 text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black'

export function LoginPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const queryClient = useQueryClient()
  const enviando = useRef(false)
  const [ocupado, setOcupado] = useState(false)
  const [erro, setErro] = useState('')
  const [campos, setCampos] = useState<Record<string, string>>({})

  const avisoSessao =
    params.get('logout') === 'incerto'
      ? avisoLogout
      : params.get('sessao') === 'expirada'
        ? avisoSessaoExpirada
        : ''

  async function enviar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (enviando.current) return
    const form = event.currentTarget
    const dados = new FormData(form)
    const matricula = String(dados.get('matricula') ?? '').trim()
    const senha = String(dados.get('senha') ?? '')
    const invalidos: Record<string, string> = {}
    if (!matricula || matricula.length > 30) {
      invalidos.matricula = 'Informe a matrícula (até 30 caracteres).'
    }
    if (!senha.trim()) {
      invalidos.senha = 'Informe a senha.'
    }
    setCampos(invalidos)
    setErro('')
    if (Object.keys(invalidos).length) {
      form
        .querySelector<HTMLInputElement>(invalidos.matricula ? '#matricula' : '#senha')
        ?.focus()
      return
    }

    enviando.current = true
    setOcupado(true)
    try {
      const identidade = await entrar(matricula, senha)
      queryClient.setQueryData(sessaoQueryKey, identidade)
      form.reset()
      await navigate('/', { replace: true })
    } catch (error) {
      if (error instanceof ApiError) {
        setCampos(error.campos ?? {})
        setErro(error.status === 401 ? 'Credenciais inválidas.' : error.message)
      } else {
        setErro('Não foi possível entrar. Tente novamente.')
      }
    } finally {
      enviando.current = false
      setOcupado(false)
    }
  }

  return (
    <main className="relative grid min-h-dvh place-items-center overflow-hidden bg-white px-6 py-12 text-neutral-900">
      <svg
        aria-hidden="true"
        viewBox="0 0 184 204"
        className="pointer-events-none absolute bottom-0 left-0 w-[clamp(4rem,19vw,14rem)] fill-neutral-950"
      >
        <path d="M0 21C42 41 69 40 92 20c26-24 31-37 62 14 41 65 41 118-7 170H0Z" />
      </svg>
      <div className="relative w-full max-w-[22rem]">
        <h1 className="mb-12 text-center text-5xl">
          <Logo />
        </h1>
        {avisoSessao && !erro && (
          <p
            role="alert"
            className="mb-4 rounded border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900"
          >
            {avisoSessao}
          </p>
        )}
        <form aria-label="Login" aria-busy={ocupado} noValidate onSubmit={enviar}>
          <fieldset disabled={ocupado} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm" htmlFor="matricula">
                Matrícula
              </label>
              <input
                className={inputClass}
                id="matricula"
                name="matricula"
                autoComplete="username"
                required
                maxLength={30}
                aria-invalid={Boolean(campos.matricula)}
                aria-describedby={campos.matricula ? 'matricula-erro' : undefined}
              />
              {campos.matricula && (
                <p className="text-sm text-red-800" id="matricula-erro">
                  {campos.matricula}
                </p>
              )}
            </div>
            <div>
              <label className="mb-1 block text-sm" htmlFor="senha">
                Senha
              </label>
              <input
                className={inputClass}
                id="senha"
                name="senha"
                type="password"
                autoComplete="current-password"
                required
                aria-invalid={Boolean(campos.senha)}
                aria-describedby={campos.senha ? 'senha-erro senha-ajuda' : 'senha-ajuda'}
              />
              {campos.senha && (
                <p className="text-sm text-red-800" id="senha-erro">
                  {campos.senha}
                </p>
              )}
              <p id="senha-ajuda" className="mt-2 text-right text-xs">
                Procure o administrador para redefinir sua senha
              </p>
            </div>
            <button
              type="submit"
              className="w-full rounded bg-black px-4 py-2.5 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:opacity-70"
            >
              {ocupado ? 'Entrando…' : 'Login'}
            </button>
          </fieldset>
        </form>
        {ocupado && (
          <p role="status" className="sr-only">
            Verificando credenciais…
          </p>
        )}
        {erro && (
          <p role="alert" className="mt-3 text-sm text-red-800">
            {erro}
          </p>
        )}
      </div>
    </main>
  )
}
