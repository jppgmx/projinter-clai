import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CardSecao } from '@/components/shared/CardSecao'
import { Campo } from '@/components/shared/Campo'
import { MensagemStatus } from '@/components/shared/MensagemStatus'
import { PageHeader } from '@/components/shared/PageHeader'
import { CamposEstudoCaso } from '@/components/estudos-caso/CamposEstudoCaso'
import { Button } from '@/components/ui/button'
import { useFormulario } from '@/hooks/useFormulario'
import { SECOES_ABERTURA, payloadAbertura, validarEstudoCaso } from '@/lib/camposEstudoCaso'
import { mensagemDeErro } from '@/lib/erros'
import { ApiError } from '@/services/apiError'
import { estudantesApi } from '@/services/estudantesService'
import { estudosCasoApi } from '@/services/estudosCasoService'

export function EstudoCasoCreatePage() {
  const matriculaUrl = useSearchParams()[0].get('matricula') ?? ''
  const queryClient = useQueryClient()
  const form = useFormulario({ matriculaEstudante: '' })
  const [aviso, setAviso] = useState('')

  const estudantes = useQuery({
    queryKey: ['estudantes', ''],
    queryFn: () => estudantesApi.consultar(),
  })
  const profissionais = useQuery({
    queryKey: ['profissionais'],
    queryFn: () => estudosCasoApi.listarProfissionais(),
  })
  const abrir = useMutation({
    mutationFn: (payload) => estudosCasoApi.abrir(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['estudos-caso'] }),
  })

  const carregando = estudantes.isPending || profissionais.isPending
  const falhou = estudantes.isError || profissionais.isError
  const semEstudantes = estudantes.isSuccess && estudantes.data.length === 0
  const semProfissionais = profissionais.isSuccess && profissionais.data.length === 0
  const urlValida = estudantes.data?.some((item) => item.matricula === matriculaUrl) ?? false
  const bloqueado = carregando || falhou || semEstudantes || semProfissionais
  // A matrícula da URL (?matricula=) pré-seleciona o estudante enquanto a pessoa não escolher outro.
  const matricula = form.valores.matriculaEstudante || (urlValida ? matriculaUrl : '')

  const situacao = carregando
    ? 'Carregando opções…'
    : falhou
      ? mensagemDeErro(
          estudantes.error ?? profissionais.error,
          'Não foi possível carregar estudantes e profissionais. Verifique a conexão e tente novamente.',
        )
      : semEstudantes
        ? 'Não há estudantes cadastrados para abrir o estudo.'
        : semProfissionais
          ? 'Não há profissionais cadastrados. Solicite ao responsável o cadastro do profissional antes de abrir o estudo.'
          : matriculaUrl && !urlValida
            ? 'A matrícula indicada não foi encontrada. Selecione um estudante da lista.'
            : 'Preencha os dados da abertura.'

  function enviar(evento) {
    evento.preventDefault()
    if (abrir.isPending || bloqueado) return
    const valores = { ...form.valores, matriculaEstudante: matricula }
    const erros = validarEstudoCaso(valores)
    if (!matricula) erros.matriculaEstudante = 'Preencha este campo.'
    form.setErros(erros)
    if (Object.keys(erros).length > 0) {
      setAviso('Confira os campos destacados antes de abrir o estudo.')
      return
    }
    setAviso('')
    abrir.mutate(payloadAbertura(valores), {
      onError: (erro) => {
        if (erro instanceof ApiError) {
          const { origemOutroInformada: outro, ...campos } = erro.campos ?? {}
          form.setErros(outro ? { ...campos, origemEncaminhamentoOutro: outro } : campos)
          setAviso(erro.message || 'Não foi possível abrir o estudo. Confira os dados informados.')
        } else {
          setAviso(
            'Falha de conexão. Os dados foram mantidos. Consulte o histórico do estudante antes de reenviar, pois a abertura pode ter sido concluída.',
          )
        }
      },
    })
  }

  const aberto = abrir.data

  return (
    <div className="clai-page">
      <PageHeader
        titulo="Abrir estudo de caso"
        descricao="Selecione um estudante e um profissional já cadastrados. Campos com * são obrigatórios."
      />

      <CardSecao titulo="Dados da abertura" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <MensagemStatus className="flex-1">{aviso || situacao}</MensagemStatus>
          {falhou ? (
            <Button
              type="button"
              variant="clai-outline"
              onClick={() => {
                void estudantes.refetch()
                void profissionais.refetch()
              }}
            >
              Tentar carregar novamente
            </Button>
          ) : null}
        </div>

        {aberto ? (
          <div className="space-y-4">
            <MensagemStatus tipo="sucesso">
              <strong className="font-semibold">
                Estudo de caso #{aberto.idEstudoCaso} criado para a matrícula{' '}
                {aberto.matriculaEstudante}.
              </strong>
              <br />
              Período letivo: {aberto.periodoLetivo} — Responsável:{' '}
              {aberto.profissionalResponsavel?.nomeProfissional}
            </MensagemStatus>
            <div className="flex flex-wrap items-center gap-3">
              <Button asChild variant="clai">
                <Link to={`/estudantes/${encodeURIComponent(aberto.matriculaEstudante)}`}>
                  Ver o histórico do estudante
                </Link>
              </Button>
              <Button asChild variant="clai-outline">
                <Link to={`/estudos-caso/${aberto.idEstudoCaso}`}>Completar estudo de caso</Link>
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={enviar} className="space-y-5" noValidate>
            <fieldset disabled={bloqueado || abrir.isPending} className="min-w-0 space-y-5">
              <div className="grid gap-4 md:grid-cols-2">
                <Campo
                  tipo="select"
                  id="matriculaEstudante"
                  label="Estudante *"
                  required
                  vazio={carregando ? 'Carregando estudantes…' : 'Selecione um estudante'}
                  opcoes={(estudantes.data ?? []).map((item) => ({
                    valor: item.matricula,
                    rotulo: `${item.nomeEstudante} (${item.matricula})`,
                  }))}
                  value={matricula}
                  erro={form.erros.matriculaEstudante}
                  onChange={(evento) => form.alterar('matriculaEstudante', evento.target.value)}
                />
              </div>
              <CamposEstudoCaso
                secoes={SECOES_ABERTURA}
                valores={form.valores}
                erros={form.erros}
                onChange={form.alterar}
                profissionais={profissionais.data}
              />
              <Button type="submit" variant="clai">
                {abrir.isPending ? 'Abrindo…' : 'Abrir estudo de caso'}
              </Button>
            </fieldset>
          </form>
        )}
      </CardSecao>
    </div>
  )
}
