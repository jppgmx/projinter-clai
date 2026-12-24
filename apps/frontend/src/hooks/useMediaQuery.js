import { useEffect, useState } from 'react'
export function useMediaQuery(consulta) {
  const [corresponde, setCorresponde] = useState(() => window.matchMedia(consulta).matches)

  useEffect(() => {
    const lista = window.matchMedia(consulta)
    const atualizar = () => setCorresponde(lista.matches)
    atualizar()
    lista.addEventListener('change', atualizar)
    return () => lista.removeEventListener('change', atualizar)
  }, [consulta])

  return corresponde
}
