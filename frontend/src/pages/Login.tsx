import { useQueryClient } from '@tanstack/react-query'
import { useRef, useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { FaUser } from 'react-icons/fa'
import { TbLockPassword } from 'react-icons/tb'
import { ApiError } from '@/utils/api-client'
import { Logo } from '@/components/logo'
import { Button } from '@/components/ui/button'
import { Campo, botaoClass } from '@/components/ui/campo'
import { avisoLogout, avisoSessaoExpirada, entrar, sessaoQueryKey } from '@/utils/auth'

export function Login() {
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
    <main className="relative grid min-h-dvh place-items-center overflow-hidden bg-white px-5 py-10 text-neutral-950 sm:px-8 sm:py-16">
      <svg
        aria-hidden="true"
        viewBox="0 0 184 204"
        className="pointer-events-none absolute bottom-0 left-0 w-[clamp(4rem,19vw,14rem)] fill-neutral-950"
      >
        <path d="M0 21C42 41 69 40 92 20c26-24 31-37 62 14 41 65 41 118-7 170H0Z" />
      </svg>
      <div className="relative w-full max-w-sm">
        <h1 className="mb-8 text-center text-4xl sm:mb-10 sm:text-5xl">
          <Logo />
        </h1>
        {avisoSessao && !erro && (
          <p
            role="alert"
            className="mb-5 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-950"
          >
            {avisoSessao}
          </p>
        )}
        <form aria-label="Login" aria-busy={ocupado} noValidate onSubmit={enviar}>
          <fieldset disabled={ocupado} className="min-w-0 space-y-5">
            <Campo
              id="matricula"
              name="matricula"
              label="Matrícula"
              icon={FaUser}
              placeholder="Digite sua matrícula"
              autoComplete="username"
              required
              maxLength={30}
              erro={campos.matricula}
            />
            <Campo
              id="senha"
              name="senha"
              label="Senha"
              icon={TbLockPassword}
              type="password"
              placeholder="Digite sua senha"
              autoComplete="current-password"
              required
              erro={campos.senha}
              ajuda="Procure o administrador para redefinir sua senha"
            />
            <Button type="submit" className={botaoClass}>
              {ocupado ? 'Entrando…' : 'Login'}
            </Button>
          </fieldset>
        </form>
        {ocupado && (
          <p role="status" className="sr-only">
            Verificando credenciais…
          </p>
        )}
        {erro && (
          <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm leading-relaxed text-red-900">
            {erro}
          </p>
        )}
      </div>
    </main>
  )
}