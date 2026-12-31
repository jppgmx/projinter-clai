import { createBrowserRouter, Navigate } from 'react-router-dom'
import { DashboardLayout } from '@/components/layout/DashboardLayout'
import { DashboardPage } from '@/pages/Dashboard'
import { LoginPage } from '@/pages/Login'
import { MinhaContaPage } from '@/pages/MinhaConta'
import { AcessoNegadoPage } from '@/pages/errors/AcessoNegado'
import { ErroGlobalPage } from '@/pages/errors/ErroGlobal'
import { PlaceholderPage } from '@/pages/errors/NaoEncontrada'
import { EstudanteCreatePage } from '@/pages/estudantes/Novo'
import { EstudanteDetailsPage } from '@/pages/estudantes/Detalhes'
import { EstudanteEditPage } from '@/pages/estudantes/Editar'
import { EstudantesListPage } from '@/pages/estudantes/Lista'
import { EstudoCasoCreatePage } from '@/pages/estudos-caso/Novo'
import { EstudoCasoDocumentosPage } from '@/pages/estudos-caso/Documentos'
import { EstudoCasoSituacaoPage } from '@/pages/estudos-caso/Situacao'
import { EstudosCasoEditPage } from '@/pages/estudos-caso/Editar'
import { PeisListPage } from '@/pages/peis/Lista'
import { PeiFormPage } from '@/pages/peis/Formulario'
import { PeiDetailsPage } from '@/pages/peis/Detalhes'
import { RaisListPage } from '@/pages/rais/Lista'
import { RaiFormPage } from '@/pages/rais/Formulario'
import { RaiDetailsPage } from '@/pages/rais/Detalhes'
import { PeasListPage } from '@/pages/peas/Lista'
import { PeaFormPage } from '@/pages/peas/Formulario'
import { PeaDetailsPage } from '@/pages/peas/Detalhes'
import { PlanoAcaoCreatePage } from '@/pages/planos-acao/Novo'
import { PlanoAcaoEditPage } from '@/pages/planos-acao/Editar'
import { PlanosAcaoListPage } from '@/pages/planos-acao/Lista'
import { RequireAuth } from '@/routes/RequireAuth'
import { RouteErrorBoundary } from '@/routes/RouteErrorBoundary'

export const rotas = [
  {
    errorElement: (
      <main className="mx-auto max-w-2xl p-6">
        <ErroGlobalPage />
      </main>
    ),
    children: [
      { path: '/login', element: <LoginPage /> },
      {
        element: <RequireAuth />,
        children: [
          {
            element: <DashboardLayout />,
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

                  { path: '/peis', element: <PeisListPage /> },
                  { path: '/peis/novo', element: <PeiFormPage /> },
                  { path: '/peis/:id', element: <PeiDetailsPage /> },
                  { path: '/peis/:id/editar', element: <PeiFormPage /> },
                  { path: '/peas', element: <PeasListPage /> },
                  { path: '/peas/novo', element: <PeaFormPage /> },
                  { path: '/peas/:id', element: <PeaDetailsPage /> },
                  { path: '/peas/:id/editar', element: <PeaFormPage /> },
                  { path: '/rais', element: <RaisListPage /> },
                  { path: '/rais/novo', element: <RaiFormPage /> },
                  { path: '/rais/:id', element: <RaiDetailsPage /> },
                  { path: '/rais/:id/editar', element: <RaiFormPage /> },

                  { path: '/planos-acao', element: <PlanosAcaoListPage /> },
                  { path: '/planos-acao/novo', element: <PlanoAcaoCreatePage /> },
                  { path: '/planos-acao/:id/editar', element: <PlanoAcaoEditPage /> },

                  { path: '/alunos', element: <Navigate to="/estudantes" replace /> },
                  { path: '/planos-estudos/estudos', element: <Navigate to="/estudos-caso" replace /> },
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