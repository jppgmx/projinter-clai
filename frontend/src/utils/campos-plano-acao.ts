import type { DadosPlano, FormularioPlano } from '@/types/planos-acao'
import { validarSimComDescricao, type CampoDef } from '@/utils/campos-estudo-caso'

type CampoPlano = CampoDef & { chave: keyof DadosPlano; simNao?: boolean }

const simNao = { tipo: 'texto', obrigatorio: true, simNao: true } as const
const area = { tipo: 'area', obrigatorio: true } as const

export const SECOES: { titulo: string; campos: CampoPlano[] }[] = [
  {
    titulo: 'Estudo e período',
    campos: [{ chave: 'periodoLetivo', label: 'Período letivo', tipo: 'texto', obrigatorio: true, max: 20 }],
  },
  {
    titulo: 'Saúde e apoio',
    campos: [
      { chave: 'comorbidadeRelevanteFlagQuais', label: 'Comorbidade relevante', ...simNao },
      { chave: 'medicacaoContinuaFlagQuais', label: 'Medicação contínua', ...simNao },
      { chave: 'frequentaServicosApoioFlagQuais', label: 'Frequenta serviços de apoio', ...simNao },
      { chave: 'apresentouDocsComprobatoriosFlagQuais', label: 'Apresentou documentos comprobatórios', ...simNao },
    ],
  },
  {
    titulo: 'Acompanhamento e intervenção',
    campos: [
      { chave: 'identificacaoNecessidadesConsideracoes', label: 'Identificação das necessidades e considerações', ...area },
      { chave: 'relatoAvancosDificuldadesPotencialidades', label: 'Relato de avanços, dificuldades e potencialidades', ...area },
      { chave: 'principaisDemandasCaso', label: 'Principais demandas do caso', ...area },
      { chave: 'propostasIniciaisIntervencao', label: 'Propostas iniciais de intervenção', ...area },
    ],
  },
  {
    titulo: 'Assinatura',
    campos: [{ chave: 'assinaturaCoordenadorClai', label: 'Assinatura do coordenador do CLAI', tipo: 'texto' }],
  },
]

const campos = SECOES.flatMap((secao) => secao.campos)

export function montarFormulario(dados?: DadosPlano): FormularioPlano {
  return Object.fromEntries(campos.map(({ chave }) => [chave, dados?.[chave] ?? ''])) as FormularioPlano
}

export function lerSimNao(valor: string) {
  const texto = valor.trim()
  if (!texto) return { escolha: '', complemento: '' }
  if (/^não$/i.test(texto)) return { escolha: 'Não', complemento: '' }
  const sim = /^sim: ?/i.exec(valor)
  return { escolha: 'Sim', complemento: sim ? valor.slice(sim[0].length) : valor }
}

export function validarPlano(form: FormularioPlano) {
  const erros: Record<string, string> = {}
  for (const { chave, obrigatorio, max, simNao } of campos) {
    const valor = form[chave].trim()
    if (obrigatorio && !valor) erros[chave] = 'Preencha este campo.'
    else if (max && valor.length > max) erros[chave] = `Use até ${max} caracteres.`
    else if (simNao && lerSimNao(form[chave]).escolha === 'Sim' &&
      !validarSimComDescricao(`Sim: ${lerSimNao(form[chave]).complemento.trim()}`)) erros[chave] = 'Se informar Sim, descreva quais.'
  }
  return erros
}

export function dadosDoPlano(form: FormularioPlano): DadosPlano {
  const dados = montarFormulario(form)
  for (const { chave, simNao } of campos) {
    if (simNao) {
      const { escolha, complemento } = lerSimNao(form[chave])
      dados[chave] = escolha === 'Sim' ? `Sim: ${complemento.trim()}` : escolha
    } else {
      dados[chave] = form[chave].trim()
    }
  }
  return { ...dados, assinaturaCoordenadorClai: dados.assinaturaCoordenadorClai || null }
}
