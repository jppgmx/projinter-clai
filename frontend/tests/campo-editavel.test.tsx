import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { CampoEditavel } from '@/components/campo-editavel'

function renderizar(onSalvar = vi.fn().mockResolvedValue(undefined)) {
  render(
    <dl>
      <CampoEditavel label="Turma" valor="A" onSalvar={onSalvar} />
    </dl>,
  )
  return onSalvar
}

describe('CampoEditavel', () => {
  it('mostra o valor e abre a edição ao clicar', async () => {
    renderizar()
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: 'Editar Turma' }))
    expect(screen.getByLabelText('Turma')).toHaveValue('A')
  })

  it('salva ao confirmar com Enter', async () => {
    const onSalvar = renderizar()
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: 'Editar Turma' }))
    const campo = screen.getByLabelText('Turma')
    await user.clear(campo)
    await user.type(campo, 'B{Enter}')
    expect(onSalvar).toHaveBeenCalledWith('B')
  })

  it('cancela com Escape sem salvar', async () => {
    const onSalvar = renderizar()
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: 'Editar Turma' }))
    const campo = screen.getByLabelText('Turma')
    await user.clear(campo)
    await user.type(campo, 'Z{Escape}')
    expect(onSalvar).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Editar Turma' })).toHaveTextContent('A')
  })

  it('mostra o erro quando o salvamento falha e mantém a edição', async () => {
    const onSalvar = renderizar(vi.fn().mockRejectedValue(new Error('Sem conexão.')))
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: 'Editar Turma' }))
    const campo = screen.getByLabelText('Turma')
    await user.clear(campo)
    await user.type(campo, 'B{Enter}')
    expect(onSalvar).toHaveBeenCalledWith('B')
    expect(await screen.findByRole('alert')).toHaveTextContent('Sem conexão.')
    expect(screen.getByLabelText('Turma')).toBeInTheDocument()
  })
})
