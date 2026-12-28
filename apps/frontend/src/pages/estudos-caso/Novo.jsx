import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { BuscaEstudante, rotuloEstudante } from '@/components/shared/BuscaEstudante'
import { CardSecao } from '@/components/shared/CardSecao'
import { MensagemStatus } from '@/components/shared/MensagemStatus'
import { PageHeader } from '@/components/shared/PageHeader'
import { CamposEstudoCaso } from '@/components/estudos-caso/CamposEstudoCaso'
import { Button } from '@/components/ui/button'
import { useFormulario } from '@/hooks/useFormulario'
import { SECOES_ABERTURA, payloadAbertura, validarEstudoCaso } from '@/lib/camposEstudoCaso'
import { mensagemDeErro } from '@/lib/erros'
import { notificar } from '@/lib/notificar'
import { ApiError } from '@/services/apiError'
import { estudantesApi } from '@/services/estudantesService'
import { estudosCasoApi } from '@/services/estudosCasoService'

export function EstudoCasoCreatePage() {
  const matriculaUrl = useSearchParams()[0].get('matricula') ?? ''
  const queryClient = useQueryClient()
  const form = useFormulario({ matriculaEstudante: '' })
  const [aviso, setAviso] = useState('')

  // null enquanto a pessoa não mexer na busca: vale o estudante indicado pela URL.
  const [escolha, setEscolha] = useState(null)
  const daUrl = useQuery({
    queryKey: ['estudante', matriculaUrl, 'abertura'],
    queryFn: () =>
      estudantesApi.detalhar(matriculaUrl).catch((erro) => {
        if (erro instanceof ApiError && erro.status === 404) return null
        throw erro
      }),
    enabled: Boolean(matriculaUrl),
  })
  const profissionais = useQuery({
    queryKey: ['profissionais'],
    queryFn: () => estudosCasoApi.listarProfissionais(),
  })
  const abrir = useMutation({
    mutationFn: (payload) => estudosCasoApi.abrir(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['estudos-caso'] }),
  })

  const carregando = profissionais.isPending || (Boolean(matriculaUrl) && daUrl.isPending)
  const falhou = profissionais.isError || daUrl.isError
  const semProfissionais = profissionais.isSuccess && profissionais.data.length === 0
  const bloqueado = carregando || falhou || semProfissionais
  const matricula = escolha ? escolha.matricula : (daUrl.data?.matricula ?? '')
  const textoEstudante = escolha ? escolha.texto : daUrl.data ? rotuloEstudante(daUrl.data) : ''

  const situacao = carregando
    ? 'Carregando opções…'
    : falhou
      ? mensagemDeErro(
          daUrl.error ?? profissionais.error,
          'Não foi possível carregar estudantes e profissionais. Verifique a conexão e tente novamente.',
        )
      : semProfissionais
          ? 'Não há profissionais cadastrados. Solicite ao responsável o cadastro do profissional antes de abrir o estudo.'
          : matriculaUrl && daUrl.data === null
            ? 'A matrícula indicada não foi encontrada. Pesquise e selecione um estudante.'
            : 'Preencha os dados da abertura.'

  function enviar(evento) {
    evento.preventDefault()
    if (abrir.isPending || bloqueado) return
    const valores = { ...form.valores, matriculaEstudante: matricula }
    const erros = validarEstudoCaso(valores)
    if (!matricula) erros.matriculaEstudante = 'Selecione um estudante nas sugestões.'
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
          setAviso('')
          notificar.erro(erro.message || 'Não foi possível abrir o estudo. Confira os dados informados.')
        } else {
          setAviso('')
          notificar.erro(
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
                if (matriculaUrl) void daUrl.refetch()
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
                <BuscaEstudante
                  texto={textoEstudante}
                  selecionado={Boolean(matricula)}
                  erro={form.erros.matriculaEstudante}
                  aoAlterar={(texto, novaMatricula) => {
                    setEscolha({ texto, matricula: novaMatricula })
                    form.alterar('matriculaEstudante', novaMatricula)
                  }}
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
