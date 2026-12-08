import type { Profissional } from '@/types/estudos'
import { ORIGENS_ENCAMINHAMENTO, type CampoDef } from '@/utils/campos-estudo-caso'
import { campoAdmin } from '@/styles/admin'

type Elemento = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement

interface CampoFormularioProps {
  campo: CampoDef
  valor: string
  erro?: string
  profissionais: Profissional[]
  onChange: (valor: string) => void
  registrar: (el: Elemento | null) => void
}

/** Um campo do formulário de abertura, escolhido pelo tipo definido em campos-estudo-caso. */
export function CampoFormulario({ campo, valor, erro, profissionais, onChange, registrar }: CampoFormularioProps) {
  const id = campo.chave
  const props = {
    id,
    value: valor,
    required: campo.obrigatorio,
    'aria-required': campo.obrigatorio ? ('true' as const) : undefined,
    'aria-invalid': Boolean(erro),
    'aria-describedby': erro ? `${id}-erro` : undefined,
    className: `${campoAdmin} mt-1`,
  }

  return (
    <div className={`min-w-0 ${campo.tipo === 'area' ? 'sm:col-span-2' : ''}`}>
      <label htmlFor={id} className="block text-xs font-medium">
        {campo.label}
        {campo.obrigatorio && <span aria-hidden="true"> *</span>}
      </label>
      {campo.tipo === 'area' ? (
        <textarea {...props} ref={registrar} rows={3} onChange={(e) => onChange(e.target.value)} />
      ) : campo.tipo === 'texto' ? (
        <input {...props} ref={registrar} maxLength={campo.max} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <select {...props} ref={registrar} onChange={(e) => onChange(e.target.value)}>
          <option value="">Selecione</option>
          {campo.tipo === 'origem'
            ? ORIGENS_ENCAMINHAMENTO.map((o) => <option key={o} value={o}>{o}</option>)
            : profissionais.map((p) => (
                <option key={p.idProfissional} value={p.idProfissional}>{p.nomeProfissional} — {p.papelCargo}</option>
              ))}
        </select>
      )}
      {campo.dica && !erro && <small className="mt-1 block text-xs text-admin-texto-suave">{campo.dica}</small>}
      {erro && <small id={`${id}-erro`} role="alert" className="mt-1 block text-xs text-red-700">{erro}</small>}
    </div>
  )
}
