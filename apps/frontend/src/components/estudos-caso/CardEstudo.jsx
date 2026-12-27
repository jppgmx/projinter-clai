import { Link } from 'react-router-dom'
import { CardSecao } from '@/components/shared/CardSecao'
export function CardEstudo({ id, nome, matricula, situacao, links = [], children }) {
  const quem = `${nome ? `${nome} — ` : ''}Matrícula ${matricula ?? 'Não informado'}`
  return (
    <CardSecao
      titulo={`Estudo de caso ${id}`}
      descricao={situacao ? `${quem} · ${situacao}` : quem}
      acao={
        links.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2">
            {links.map((link) => (
              <Link key={link.para} to={link.para} className="clai-btn-secondary">
                {link.rotulo}
              </Link>
            ))}
          </div>
        ) : null
      }
    >
      {children}
    </CardSecao>
  )
}
