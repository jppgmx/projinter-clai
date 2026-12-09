import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { campoAdmin } from '@/styles/admin'

type Estado = 'ocioso' | 'editando' | 'salvando'

export interface OpcaoCampo {
  valor: string
  rotulo: string
}

interface CampoEditavelProps {
  label: string
  valor: string | null
  onSalvar: (novo: string) => Promise<unknown>
  /** Texto longo: Enter quebra a linha e Ctrl+Enter (ou sair do campo) salva. */
  multilinha?: boolean
  /** Lista de opções: vira uma seleção que salva ao escolher. */
  opcoes?: OpcaoCampo[]
  somenteLeitura?: boolean
  obrigatorio?: boolean
  dica?: string
}

/** Mostra o valor como texto. Clique para editar: Enter ou sair do campo salva; Esc cancela. */
export function CampoEditavel({ label, valor, onSalvar, multilinha, opcoes, somenteLeitura, obrigatorio, dica }: CampoEditavelProps) {
  const id = useId()
  const [estado, setEstado] = useState<Estado>('ocioso')
  const estadoRef = useRef<Estado>('ocioso')
  const [rascunho, setRascunho] = useState('')
  const [erro, setErro] = useState<string | null>(null)
  const campoRef = useRef<HTMLElement | null>(null)

  // A ref acompanha o estado para que eventos disparados durante a troca de tela (como blur) leiam o valor atual.
  function mudar(novo: Estado) {
    estadoRef.current = novo
    setEstado(novo)
  }

  useEffect(() => {
    if (estado === 'editando') campoRef.current?.focus()
  }, [estado])

  function abrir() {
    setRascunho(valor ?? '')
    setErro(null)
    mudar('editando')
  }

  function cancelar() {
    setErro(null)
    mudar('ocioso')
  }

  async function confirmar(valorNovo = rascunho) {
    if (estadoRef.current !== 'editando') return
    const novo = valorNovo.trim()
    if (novo === (valor ?? '')) return cancelar()
    mudar('salvando')
    try {
      await onSalvar(novo)
      mudar('ocioso')
    } catch (error) {
      setErro(error instanceof Error ? error.message : 'Não foi possível salvar.')
      mudar('editando')
    }
  }

  function aoTeclar(e: KeyboardEvent<HTMLElement>) {
    if (e.key === 'Escape') return cancelar()
    if (e.key !== 'Enter' || opcoes) return
    if (!multilinha) return void confirmar()
    if (e.ctrlKey || e.metaKey) void confirmar()
  }

  const propsControle = {
    id,
    disabled: estado === 'salvando',
    onBlur: () => void confirmar(),
    onKeyDown: aoTeclar,
    'aria-invalid': Boolean(erro),
    'aria-describedby': erro ? `${id}-erro` : undefined,
    className: campoAdmin,
  }
  const texto = opcoes ? (opcoes.find((o) => o.valor === (valor ?? ''))?.rotulo ?? valor) : valor
  const exibido = texto?.trim() || <span className="text-admin-texto-suave">Não informado</span>

  return (
    <div className="min-w-0">
      <dt className="text-xs font-medium text-admin-texto-suave">
        <label htmlFor={estado === 'ocioso' ? undefined : id}>{label}</label>
        {obrigatorio && <span aria-hidden="true"> *</span>}
      </dt>
      <dd className="mt-1">
        {somenteLeitura ? (
          <p className="rounded-xl bg-admin-fundo px-2 py-1 text-xs break-words whitespace-pre-wrap text-admin-texto">{exibido}</p>
        ) : estado === 'ocioso' ? (
          <button
            type="button"
            onClick={abrir}
            aria-label={`Editar ${label}`}
            className={`block w-full rounded-xl bg-admin-fundo px-2 py-1 text-left text-xs break-words text-admin-texto hover:ring-2 hover:ring-admin-azul focus-visible:outline-2 focus-visible:outline-admin-azul ${multilinha ? 'whitespace-pre-wrap' : ''}`}
          >
            {exibido}
          </button>
        ) : (
          <>
            {opcoes ? (
              <select
                {...propsControle}
                ref={(el) => { campoRef.current = el }}
                value={rascunho}
                onChange={(e) => {
                  setRascunho(e.target.value)
                  void confirmar(e.target.value)
                }}
              >
                {opcoes.map((o) => <option key={o.valor} value={o.valor}>{o.rotulo}</option>)}
              </select>
            ) : multilinha ? (
              <textarea {...propsControle} ref={(el) => { campoRef.current = el }} rows={4} value={rascunho} onChange={(e) => setRascunho(e.target.value)} />
            ) : (
              <input {...propsControle} ref={(el) => { campoRef.current = el }} value={rascunho} onChange={(e) => setRascunho(e.target.value)} />
            )}
            {erro && (
              <small id={`${id}-erro`} role="alert" className="mt-1 block text-xs text-red-700">
                {erro}
              </small>
            )}
          </>
        )}
        {dica && <small className="mt-1 block px-2 text-xs text-admin-texto-suave">{dica}</small>}
      </dd>
    </div>
  )
}
