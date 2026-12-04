import { createBrowserRouter, Navigate, type RouteObject } from 'react-router-dom'
import { MinhaContaPage } from '@/features/auth/minha-conta-page'
import { LoginPage } from '@/features/auth/login-page'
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
import { PlanosAcaoListPage } from '@/features/planos-acao/planos-acao-list-page'
import { PlanoAcaoCreatePage } from '@/features/planos-acao/plano-acao-create-page'
import { PlanoAcaoEditPage } from '@/features/planos-acao/plano-acao-edit-page'
import { PlaceholderPage } from '@/features/placeholder/placeholder-page'
import { AcessoNegadoPage } from '@/features/errors/acesso-negado-page'
import { ErroGlobalPage } from '@/features/errors/erro-global-page'
import { AdminLayout } from '@/features/admin/admin-layout'
import { ContasAdminPage } from '@/features/admin/contas-admin-page'
import { RequireAdmin } from '@/features/admin/require-admin'
import { ResumoAdminPage } from '@/features/admin/resumo-admin-page'
import { AppLayout } from './layout/app-layout'
import { RouteErrorBoundary } from './route-error-boundary'

export const rotas: RouteObject[] = [
  {
    errorElement: <main className="mx-auto max-w-2xl p-6"><ErroGlobalPage /></main>,
    children: [
      { path: '/login', element: <LoginPage /> },
      {
        element: <RequireAuth />,
        children: [
          {
            element: <AppLayout />,
            children: [
              {
                errorElement: <RouteErrorBoundary />,
                children: [
                  { path: '/403', element: <AcessoNegadoPage /> },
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
                  { path: '/planos-acao', element: <PlanosAcaoListPage /> },
                  { path: '/planos-acao/novo', element: <PlanoAcaoCreatePage /> },
                  { path: '/planos-acao/:id/editar', element: <PlanoAcaoEditPage /> },
                  { path: '/alunos', element: <Navigate to="/estudantes" replace /> },
                  { path: '/planos-estudos/estudos', element: <Navigate to="/estudos-caso" replace /> },
                  {
                    element: <RequireAdmin />,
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
                  { path: '*', element: <PlaceholderPage title="Página não encontrada" /> },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
]

export const router = createBrowserRouter(rotas)
