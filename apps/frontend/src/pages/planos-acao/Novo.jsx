import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { estudantesApi } from '@/services/estudantesService'
import { estudosCasoApi } from '@/services/estudosCasoService'
import { acessoNegado, ApiError } from '@/services/apiError'
import { PageHeader } from '@/components/shared/PageHeader'
import { Button } from '@/components/ui/button'
import { PlanoAcaoForm } from '@/components/planos-acao/PlanoAcaoForm'
import { VinculoPlanoAcao } from '@/components/planos-acao/VinculoPlanoAcao'
import { planosAcaoApi, planosAcaoQuery } from '@/services/planosAcaoService'
export function PlanoAcaoCreatePage() {
  const [matricula, setMatricula] = useState('')
  const [estudoId, setEstudoId] = useState('')
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const estudantes = useQuery({
    queryKey: ['planos-acao', 'estudantes'],
    queryFn: () => estudantesApi.consultar(),
    throwOnError: (erro) => acessoNegado(erro),
  })
  const estudos = useQuery({
    queryKey: ['planos-acao', 'estudos-caso', matricula],
    queryFn: () => estudosCasoApi.listar(matricula),
    enabled: Boolean(matricula),
  })
  const criacao = useMutation({
    retry: false,
    mutationFn: (dados) => planosAcaoApi.criar(Number(estudoId), dados),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: planosAcaoQuery.queryKey, exact: true })
      void navigate('/planos-acao')
    },
  })
  const erroApi = criacao.error instanceof ApiError ? criacao.error : undefined
  const vinculoValido =
    estudantes.isSuccess &&
    estudos.isSuccess &&
    estudantes.data.some((estudante) => estudante.matricula === matricula) &&
    estudos.data.some(
      (estudo) =>
        String(estudo.idEstudoCaso) === estudoId && estudo.matriculaEstudante === matricula,
    )
  return (
    <div className="clai-page">
      <PageHeader
        titulo="Criar plano de ação"
        descricao="Escolha o estudante e o estudo de caso e preencha o plano. Campos com * são obrigatórios."
      />
      <PlanoAcaoForm
        vinculo={
          <VinculoPlanoAcao
            estudantes={estudantes}
            estudos={estudos}
            matricula={matricula}
            estudoId={estudoId}
            erroEstudo={erroApi?.campos?.idEstudoCaso}
            selecionarEstudante={(valor) => {
              setMatricula(valor)
              setEstudoId('')
              criacao.reset()
            }}
            selecionarEstudo={(valor) => {
              setEstudoId(valor)
              criacao.reset()
            }}
          />
        }
        pendente={criacao.isPending}
        bloqueado={!vinculoValido || estudos.isFetching || erroApi?.status === 404}
        erro={criacao.error}
        recuperar={
          erroApi?.status === 404 || erroApi?.status === 409 ? (
            <Button
              type="button"
              variant="clai-outline"
              onClick={() => {
                setEstudoId('')
                criacao.reset()
                void estudos.refetch()
              }}
            >
              Atualizar estudos de caso
            </Button>
          ) : erroApi?.status === 0 ? (
            <p className="text-sm">
              <Link
                to="/planos-acao"
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                Consulte a lista de planos (abre em nova aba)
              </Link>{' '}
              para verificar se o plano foi criado antes de tentar salvar novamente.
            </p>
          ) : undefined
        }
        salvar={criacao.mutate}
      />
    </div>
  )
}
