import { useState } from 'react'
export function useFormulario(inicial = {}) {
  const [valores, setValores] = useState(inicial)
  const [erros, setErros] = useState({})

  function alterar(campo, valor) {
    setValores((anterior) => ({ ...anterior, [campo]: valor }))
    setErros((anterior) => {
      if (!anterior[campo]) return anterior
      const { [campo]: _removido, ...resto } = anterior
      return resto
    })
  }

  return { valores, erros, setErros, alterar }
}
