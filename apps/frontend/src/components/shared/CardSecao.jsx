import { useId } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '@/components/shared/Card'
export function CardSecao({
  id,
  titulo,
  descricao,
  acao,
  acaoPara,
  acaoTexto = 'Ver todos',
  className = '',
  children,
}) {
  const idGerado = useId()
  const idTitulo = id ?? idGerado

  return (
    <Card
      aria-labelledby={titulo ? idTitulo : undefined}
      className={`min-w-0 p-4 sm:p-6 ${className}`}
    >
      {titulo ? (
        <div className="clai-section-header">
          <div className="min-w-0">
            <h2 id={idTitulo} className="clai-section-title">
              {titulo}
            </h2>
            {descricao ? <p className="mt-0.5 text-sm text-clai-text">{descricao}</p> : null}
          </div>
          {acao}
          {acaoPara && (
            <Link to={acaoPara} className="clai-link-action">
              {acaoTexto} ›
            </Link>
          )}
        </div>
      ) : null}
      {children}
    </Card>
  )
}
