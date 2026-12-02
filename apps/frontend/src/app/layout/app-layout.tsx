import { Bell, ShieldCheck } from 'lucide-react'
import { useId } from 'react'
import { Outlet } from 'react-router-dom'
import { Sidebar } from './sidebar'

export function AppLayout() {
  const notificationHintId = useId()

  return (
    <div className="flex min-h-dvh flex-col bg-neutral-100 text-neutral-950 md:[--sidebar-width:16rem] md:pl-(--sidebar-width)">
      <div className="fixed right-4 top-2 z-10">
        <button
          type="button"
          aria-disabled="true"
          aria-label="Notificações: em breve"
          aria-describedby={notificationHintId}
          onClick={() => {}}
          className="peer flex size-10 items-center justify-center rounded-md bg-[#171717] text-[#D4D4D4] focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[#FDE68A]"
        >
          <Bell aria-hidden="true" className="size-5" />
        </button>
        <span
          id={notificationHintId}
          role="tooltip"
          className="invisible absolute right-full top-1/2 mr-2 -translate-y-1/2 whitespace-nowrap rounded-md bg-[#171717] px-3 py-2 text-sm text-[#F5F5F5] peer-focus-visible:visible peer-hover:visible"
        >
          Notificações em breve
        </span>
      </div>
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
        <footer className="mx-auto w-full max-w-7xl px-4 pb-5 text-xs leading-relaxed text-neutral-700 sm:px-6 lg:px-8">
          <p className="flex items-start gap-2 py-3">
            <ShieldCheck aria-hidden="true" className="size-4 shrink-0" />
            <span>
              Trate os dados dos estudantes com responsabilidade e compartilhe somente com a equipe responsável.
            </span>
          </p>
          <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 border-t border-neutral-300 pt-3">
            <span>CLAI · Sistema de Acompanhamento Inclusivo</span>
            <span>Inclusão se constrói em conjunto.</span>
          </div>
        </footer>
      </div>
    </div>
  )
}
