import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
export function CabecalhoEstudo({ id, nome, matricula, situacao, links = [] }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-clai-panel border border-clai-divider bg-clai-panel p-4">
      <div>
        <h3 className="text-base font-bold text-clai-ink">Estudo de caso {id}</h3>
        <p className="text-sm text-clai-text">
          {nome ? `${nome} — ` : ''}Matrícula {matricula ?? 'Não informado'}
        </p>
        {situacao ? <p className="mt-1 text-xs font-medium text-clai-text">{situacao}</p> : null}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {links.map((link) => (
          <Button key={link.para} asChild variant="clai-outline">
            <Link to={link.para}>{link.rotulo}</Link>
          </Button>
        ))}
      </div>
    </div>
  )
}
