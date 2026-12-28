import { describe, expect, test, vi } from 'vitest'
import { toast } from 'react-toastify'
import { notificar } from '@/lib/notificar'

describe('notificar', () => {
  test('sucesso e erro usam durações diferentes e encaminham a mensagem ao toast', () => {
    const success = vi.spyOn(toast, 'success').mockReturnValue('id-sucesso')
    const error = vi.spyOn(toast, 'error').mockReturnValue('id-erro')

    expect(notificar.sucesso('Estudante cadastrado com sucesso.')).toBe('id-sucesso')
    expect(notificar.erro('Falha ao salvar.')).toBe('id-erro')

    expect(success).toHaveBeenCalledWith('Estudante cadastrado com sucesso.', { autoClose: 3500, className: 'clai-toast clai-toast-sucesso' })
    expect(error).toHaveBeenCalledWith('Falha ao salvar.', { autoClose: 7000, className: 'clai-toast clai-toast-erro' })
  })
})
