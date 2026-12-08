import { createBrowserRouter, Navigate, type RouteObject } from 'react-router-dom'
import { AppLayout } from '@/components/layout/app-layout'
import { RedirecionarEdicaoEstudante, RedirecionarEdicaoPlano, RedirecionarEstudo } from '@/components/redirecionamentos-legados'
import { RouteErrorBoundary } from '@/components/route-error-boundary'
import { AcessoNegado } from '@/pages/AcessoNegado'
import { RequireAuth } from '@/components/RequireAuth'
import { AdminContas } from '@/pages/AdminContas'
import { AdminVisaoGeral } from '@/pages/AdminVisaoGeral'
import { RequireAdmin } from '@/components/admin/require-admin'
import { Dashboard } from '@/pages/Dashboard'
import { EstudanteDetalhes } from '@/pages/EstudanteDetalhes'
import { EstudanteNovo } from '@/pages/EstudanteNovo'
import { EstudoCasoDetalhes } from '@/pages/EstudoCasoDetalhes'
import { EstudoCasoNovo } from '@/pages/EstudoCasoNovo'
import { EstudosCasoLista } from '@/pages/EstudosCasoLista'
import { EstudantesLista } from '@/pages/EstudantesLista'
import { Login } from '@/pages/Login'
import { MinhaConta } from '@/pages/MinhaConta'
import { PlanoAcaoDetalhes } from '@/pages/PlanoAcaoDetalhes'
import { PlanoAcaoNovo } from '@/pages/PlanoAcaoNovo'
import { PlanosAcaoLista } from '@/pages/PlanosAcaoLista'
import { NaoEncontrada } from '@/pages/NaoEncontrada'

// Tabela de rotas exportada à parte para os testes montarem um roteador em memória.
// Toda URL desconhecida cai no `*` de dentro de RequireAuth: sem sessão vai para /login,
// com sessão mostra a página 404.
export const rotas: RouteObject[] = [
  { path: '/login', element: <Login /> },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppLayout />,
        children: [{
          errorElement: <RouteErrorBoundary />,
          children: [
            { path: '/', element: <Dashboard /> },
            { path: '/minha-conta', element: <MinhaConta /> },
            { path: '/estudantes', element: <EstudantesLista /> },
            { path: '/estudantes/novo', element: <EstudanteNovo /> },
            { path: '/estudantes/:matricula', element: <EstudanteDetalhes /> },
            { path: '/estudos-caso', element: <EstudosCasoLista /> },
            { path: '/estudos-caso/novo', element: <EstudoCasoNovo /> },
            { path: '/estudos-caso/:id', element: <EstudoCasoDetalhes /> },
            { path: '/planos-acao', element: <PlanosAcaoLista /> },
            { path: '/planos-acao/novo', element: <PlanoAcaoNovo /> },
            { path: '/planos-acao/:id', element: <PlanoAcaoDetalhes /> },
            { path: '/planos-acao/:id/editar', element: <RedirecionarEdicaoPlano /> },
            {
              element: <RequireAdmin />,
              children: [
                { path: '/admin', element: <AdminVisaoGeral /> },
                { path: '/admin/contas', element: <AdminContas /> },
              ],
            },
            { path: '/403', element: <AcessoNegado /> },
            { path: '/alunos', element: <Navigate to="/estudantes" replace /> },
            { path: '/planos-estudos/estudos', element: <Navigate to="/estudos-caso" replace /> },
            { path: '/estudantes/:matricula/editar', element: <RedirecionarEdicaoEstudante /> },
            { path: '/estudos-caso/situacao', element: <RedirecionarEstudo /> },
            { path: '/estudos-caso/:id/situacao', element: <RedirecionarEstudo /> },
            { path: '/estudos-caso/documentos', element: <RedirecionarEstudo /> },
            { path: '/estudos-caso/:id/documentos', element: <RedirecionarEstudo /> },
            { path: '*', element: <NaoEncontrada /> },
          ],
        }],
      },
    ],
  },
]

export const router = createBrowserRouter(rotas)
