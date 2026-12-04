import { type ReactNode } from 'react'
import { Dialog } from 'radix-ui'

type DialogoProps = {
  titulo: string
  descricao: string
  aoFechar: () => void
  restaurarFoco: () => void
  ocupado: boolean
  children: ReactNode
  onEscapeKeyDown?: (evento: KeyboardEvent) => void
  largo?: boolean
}

export function DialogoAdmin({ titulo, descricao, aoFechar, restaurarFoco, ocupado, children, onEscapeKeyDown, largo = false }: DialogoProps) {
  return (
    <Dialog.Root open onOpenChange={(aberto) => { if (!aberto && !ocupado) aoFechar() }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/50" />
        <Dialog.Content
          className={`fixed top-1/2 left-1/2 z-50 max-h-[90dvh] w-[calc(100%_-_2rem)] -translate-1/2 overflow-y-auto rounded-xl border border-border bg-background p-6 text-foreground shadow-lg ${largo ? 'max-w-3xl' : 'max-w-lg'}`}
          onEscapeKeyDown={onEscapeKeyDown}
          onCloseAutoFocus={(evento) => {
            evento.preventDefault()
            restaurarFoco()
          }}
        >
          <Dialog.Title className="text-xl font-semibold">{titulo}</Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-muted-foreground">{descricao}</Dialog.Description>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

