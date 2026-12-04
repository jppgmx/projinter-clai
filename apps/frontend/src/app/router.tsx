import { createBrowserRouter, Navigate, type RouteObject } from 'react-router-dom'
import { LoginPage } from '@/features/auth/login-page'
import { MinhaContaPage } from '@/features/auth/minha-conta-page'
import { RequireAuth } from '@/features/auth/require-auth'
import { DashboardPage } from '@/features/dashboard/dashboard-page'
import { EstudanteCreatePage } from '@/features/estudantes/estudante-create-page'
import { EstudanteDetailsPage } from '@/features/estudantes/estudante-details-page'
import { EstudanteEditPage } from '@/features/estudantes/estudante-edit-page'
import { EstudantesListPage } from '@/features/estudantes/estudantes-list-page'
import { EstudoCasoCreatePage } from '@/features/estudos-caso/estudo-caso-create-page'
import { EstudoCasoDocumentosPage } from '@/features/estudos-caso/estudo-caso-documentos-page'
import { EstudoCasoSituacaoPage } from '@/features/estudos-caso/estudo-caso-situacao-page'
import { EstudosCasoEditPage } from '@/features/estudos-caso/estudos-caso-edit-page'
import { PlaceholderPage } from '@/features/placeholder/placeholder-page'
import { AdminLayout } from '@/features/admin/admin-layout'
import { ContasAdminPage } from '@/features/admin/contas-admin-page'
import { ResumoAdminPage } from '@/features/admin/resumo-admin-page'
import { RequireAdmin } from '@/features/admin/require-admin'
import { AppLayout } from './layout/app-layout'

export const rotas: RouteObject[] = [
  { path: '/login', element: <LoginPage /> },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <RequireAdmin />,
        children: [
          {
            element: <AppLayout />,
            children: [
              {
                element: <AdminLayout />,
                children: [
                  { path: '/admin', element: <ResumoAdminPage /> },
                  { path: '/admin/contas', element: <ContasAdminPage /> },
                ],
              },
            ],
          },
        ],
      },
      {
        element: <AppLayout />,
        children: [
          { path: '/', element: <DashboardPage /> },
          { path: '/minha-conta', element: <MinhaContaPage /> },
          { path: '/estudantes', element: <EstudantesListPage /> },
          { path: '/estudantes/novo', element: <EstudanteCreatePage /> },
          { path: '/estudantes/:matricula', element: <EstudanteDetailsPage /> },
          { path: '/estudantes/:matricula/editar', element: <EstudanteEditPage /> },
          { path: '/estudos-caso', element: <EstudosCasoEditPage /> },
          { path: '/estudos-caso/novo', element: <EstudoCasoCreatePage /> },
          { path: '/estudos-caso/documentos', element: <EstudoCasoDocumentosPage /> },
          { path: '/estudos-caso/:id/documentos', element: <EstudoCasoDocumentosPage /> },
          { path: '/estudos-caso/situacao', element: <EstudoCasoSituacaoPage /> },
          { path: '/estudos-caso/:id/situacao', element: <EstudoCasoSituacaoPage /> },
          { path: '/estudos-caso/:id', element: <EstudosCasoEditPage /> },
          { path: '/alunos', element: <Navigate to="/estudantes" replace /> },
          { path: '/planos-estudos/estudos', element: <Navigate to="/estudos-caso" replace /> },
          { path: '*', element: <PlaceholderPage title="Página não encontrada" /> },
        ],
      },
    ],
  },
]

export const router = createBrowserRouter(rotas)
