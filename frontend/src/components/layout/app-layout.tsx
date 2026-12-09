import { Bell } from 'lucide-react'
import { useId } from 'react'
import { Outlet } from 'react-router-dom'
import { Sidebar } from './sidebar'

export function AppLayout() {
  const notificationHintId = useId()

  return (
    <div className="flex min-h-dvh flex-col bg-admin-fundo text-admin-texto md:[--sidebar-width:16rem] md:pl-(--sidebar-width)">
      <div className="fixed right-4 top-2 z-10">
        <button
          type="button"
          aria-disabled="true"
          aria-label="Notificações: em breve"
          aria-describedby={notificationHintId}
          onClick={() => {}}
          className="peer flex size-10 items-center justify-center rounded-md text-clai-active hover:bg-neutral-200 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[#FDE68A]"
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
        <main className="w-full flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
