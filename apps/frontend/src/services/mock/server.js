import { sessaoAtual } from '@/services/authFake'
import { CAMPOS_TEXTO_ESTUDO_CASO, ORIGENS_ENCAMINHAMENTO } from '@/lib/camposEstudoCaso'
import { lerDb, salvarDb } from '@/services/mock/db'

/**
 * "Servidor" falso: recebe o mesmo caminho e init que iriam para o fetch e devolve um
 * Response como o back end devolveria (JSON; erros no formato ProblemDetail com `campos`).
 * As regras e as mensagens seguem o back end Spring do CLAI (DTOs, serviços e exceções).
 * Exige estar logada (sessão do authFake). Rotas desconhecidas respondem 404.
 */
const ATRASO_MS = 250

function json(corpo, status = 200) {
  return new Response(JSON.stringify(corpo), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

function problema(status, title, detail, campos) {
  return json({ title, detail, status, ...(campos ? { campos } : {}) }, status)
}

// Mesmos títulos do ApiExceptionHandler do back end.
const dadosInvalidos = (detail, campos) => problema(400, 'Dados inválidos', detail, campos)
const revisarCampos = (campos) => dadosInvalidos('Revise os campos informados.', campos)
const naoEncontrado = (detail) => problema(404, 'Recurso não encontrado', detail)
const conflito = (detail) => problema(409, 'Conflito de dados', detail)

const vazio = (valor) => valor === null || valor === undefined || String(valor).trim() === ''
const limpar = (valor) => (vazio(valor) ? null : String(valor).trim())
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function regra(campos, chave, valor, { obrigatorio, max, email, mensagens }) {
  if (campos[chave]) return
  const texto = limpar(valor) ?? ''
  const m = mensagens
  if (obrigatorio && !texto) campos[chave] = m.obrigatorio
  else if (max && texto.length > max) campos[chave] = m.maximo(max)
  else if (email && texto && !EMAIL.test(texto)) campos[chave] = 'Informe um e-mail válido.'
}

// --- estudantes -----------------------------------------------------------------------------

const msgEstudante = {
  obrigatorio: 'Campo obrigatório.',
  maximo: (n) => `Use no máximo ${n} caracteres.`,
}

function validarEstudante(p) {
  const c = {}
  const r = (chave, opcoes) => regra(c, chave, p[chave], { ...opcoes, mensagens: msgEstudante })
  r('matricula', { obrigatorio: true, max: 30 })
  r('turma', { obrigatorio: true, max: 50 })
  r('nomeEstudante', { obrigatorio: true, max: 150 })
  r('periodoIngresso', { obrigatorio: true, max: 20 })
  r('dataNascimentoIdade', { obrigatorio: true, max: 60 })
  r('telefoneEstudante', { max: 30 })
  r('emailEstudante', { email: true, max: 150 })
  r('nomeResponsavel', { max: 150 })
  r('grauParentesco', { max: 60 })
  r('telefoneResponsavel', { max: 30 })
  r('emailResponsavel', { email: true, max: 150 })
  if (p.curso === null || p.curso === undefined) c.curso = 'Selecione um curso.'
  else if (p.curso.idCurso === null || p.curso.idCurso === undefined) c['curso.idCurso'] = 'Selecione um curso.'
  else if (!(Number(p.curso.idCurso) > 0)) c['curso.idCurso'] = 'Selecione um curso válido.'
  return c
}

function resumoEstudante(e) {
  return {
    matricula: e.matricula,
    nomeEstudante: e.nomeEstudante,
    curso: e.curso,
    turma: e.turma,
    periodoIngresso: e.periodoIngresso,
  }
}

function detalhesEstudante(db, e) {
  return {
    ...e,
    estudosDeCaso: db.estudosCaso
      .filter((estudo) => estudo.matriculaEstudante === e.matricula)
      .sort((a, b) => b.idEstudoCaso - a.idEstudoCaso)
      .map((estudo) => ({
        idEstudoCaso: estudo.idEstudoCaso,
        periodoLetivo: estudo.campos.periodoLetivo,
        datasAtendimentoAnamnese: estudo.campos.datasAtendimentoAnamnese,
        origemEncaminhamento: estudo.campos.origemEncaminhamento,
        origemEncaminhamentoOutro: estudo.campos.origemEncaminhamentoOutro,
        motivoPrincipal: estudo.campos.motivoPrincipal,
        demandaEstudante: estudo.campos.demandaEstudante,
        demandaFamiliaResponsavel: estudo.campos.demandaFamiliaResponsavel,
        demandaEquipeEscolar: estudo.campos.demandaEquipeEscolar,
        dataFechamento: estudo.dataFechamento,
      })),
  }
}

function montarEstudante(curso, p) {
  return {
    matricula: limpar(p.matricula),
    nomeEstudante: limpar(p.nomeEstudante),
    curso,
    turma: limpar(p.turma),
    periodoIngresso: limpar(p.periodoIngresso),
    dataNascimentoIdade: limpar(p.dataNascimentoIdade),
    telefoneEstudante: limpar(p.telefoneEstudante),
    emailEstudante: limpar(p.emailEstudante),
    nomeResponsavel: limpar(p.nomeResponsavel),
    grauParentesco: limpar(p.grauParentesco),
    telefoneResponsavel: limpar(p.telefoneResponsavel),
    emailResponsavel: limpar(p.emailResponsavel),
  }
}

function rotasEstudantes(db, metodo, rota, url, corpo) {
  if (metodo === 'GET' && rota === '/cursos') return json(db.cursos)

  if (metodo === 'GET' && rota === '/estudantes') {
    const termo = (url.searchParams.get('busca') ?? '').trim().toLowerCase()
    const lista = db.estudantes
      .filter(
        (e) =>
          !termo ||
          e.nomeEstudante.toLowerCase().includes(termo) ||
          e.matricula.toLowerCase().includes(termo),
      )
      .sort(
        (a, b) =>
          a.nomeEstudante.toLowerCase().localeCompare(b.nomeEstudante.toLowerCase(), 'pt-BR') ||
          a.matricula.localeCompare(b.matricula),
      )
    return json(lista.map(resumoEstudante))
  }

  if (metodo === 'POST' && rota === '/estudantes') {
    const campos = validarEstudante(corpo)
    if (Object.keys(campos).length) return revisarCampos(campos)
    const curso = db.cursos.find((c) => c.idCurso === Number(corpo.curso.idCurso))
    if (!curso) return dadosInvalidos('Curso informado não encontrado.')
    const matricula = limpar(corpo.matricula)
    if (db.estudantes.some((e) => e.matricula === matricula)) return conflito('Matrícula já cadastrada.')
    const novo = montarEstudante(curso, corpo)
    db.estudantes.push(novo)
    salvarDb()
    return json(resumoEstudante(novo), 201)
  }

  const um = rota.match(/^\/estudantes\/([^/]+)$/)
  if (um) {
    const matricula = decodeURIComponent(um[1])
    const indice = db.estudantes.findIndex((e) => e.matricula === matricula)

    if (metodo === 'GET') {
      if (indice < 0) return naoEncontrado('Estudante não encontrado.')
      return json(detalhesEstudante(db, db.estudantes[indice]))
    }

    if (metodo === 'PUT') {
      const campos = validarEstudante(corpo)
      if (Object.keys(campos).length) return revisarCampos(campos)
      if (matricula !== limpar(corpo.matricula)) {
        return dadosInvalidos('A matrícula não pode ser alterada.')
      }
      if (indice < 0) return naoEncontrado('Estudante não encontrado.')
      const curso = db.cursos.find((c) => c.idCurso === Number(corpo.curso.idCurso))
      if (!curso) return dadosInvalidos('Curso informado não encontrado.')
      db.estudantes[indice] = montarEstudante(curso, corpo)
      salvarDb()
      return json(detalhesEstudante(db, db.estudantes[indice]))
    }
  }

  return null
}

// --- estudos de caso ------------------------------------------------------------------------

const ORIGENS = ORIGENS_ENCAMINHAMENTO
const SO_SIM = /^sim[\s:–—,;-]*$/i
const LIMITES = { periodoLetivo: 20, origemEncaminhamento: 50, origemEncaminhamentoOutro: 150 }

const nomeDoEstudante = (db, matricula) =>
  db.estudantes.find((e) => e.matricula === matricula)?.nomeEstudante ?? null

function statusDe(e) {
  return e.arquivado ? 'ARQUIVADO' : e.trancado ? 'TRANCADO' : e.dataFechamento ? 'FINALIZADO' : 'EM_ANDAMENTO'
}

function motivoBloqueio(e) {
  return e.arquivado
    ? 'Estudo de caso arquivado não pode ser alterado.'
    : e.trancado
      ? 'Estudo de caso trancado não pode ser alterado.'
      : e.dataFechamento
        ? 'Estudo de caso finalizado não pode ser alterado.'
        : null
}

function resumoEstudoCaso(db, e) {
  return {
    idEstudoCaso: e.idEstudoCaso,
    matriculaEstudante: e.matriculaEstudante,
    nomeEstudante: nomeDoEstudante(db, e.matriculaEstudante),
    periodoLetivo: e.campos.periodoLetivo,
    status: statusDe(e),
    editavel: motivoBloqueio(e) === null,
  }
}

function edicaoEstudoCaso(db, e) {
  const motivo = motivoBloqueio(e)
  return {
    idEstudoCaso: e.idEstudoCaso,
    matriculaEstudante: e.matriculaEstudante,
    nomeEstudante: nomeDoEstudante(db, e.matriculaEstudante),
    campos: e.campos,
    profissionais: e.profissionais,
    arquivado: e.arquivado,
    trancado: e.trancado,
    dataFechamento: e.dataFechamento,
    status: statusDe(e),
    editavel: motivo === null,
    motivoBloqueio: motivo,
  }
}

function situacaoEstudoCaso(e) {
  return {
    idEstudoCaso: e.idEstudoCaso,
    matriculaEstudante: e.matriculaEstudante,
    arquivado: e.arquivado,
    dataArquivamento: e.dataArquivamento,
    motivoArquivamento: e.motivoArquivamento,
    trancado: e.trancado,
    dataTrancamento: e.dataTrancamento,
    justificativaTrancamento: e.justificativaTrancamento,
    dataFechamento: e.dataFechamento,
  }
}

function agoraISO() {
  const d = new Date()
  const dois = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}T${dois(d.getHours())}:${dois(d.getMinutes())}:${dois(d.getSeconds())}`
}

/** Regras da abertura (AberturaEstudoCaso). Também valida o resultado de uma edição. */
function validarAbertura(p) {
  const c = {}
  const m = { obrigatorio: 'Campo obrigatório.', maximo: (n) => `Use no máximo ${n} caracteres.` }
  const r = (chave, opcoes) => regra(c, chave, p[chave], { ...opcoes, mensagens: m })
  const simDescrito = (chave, o_que) => {
    if (!c[chave] && SO_SIM.test(limpar(p[chave]) ?? '')) c[chave] = `Se informar Sim, descreva quais ${o_que}.`
  }

  const matricula = limpar(p.matriculaEstudante) ?? ''
  if (!matricula) c.matriculaEstudante = 'Selecione um estudante.'
  else if (matricula.length > 30) c.matriculaEstudante = 'Use no máximo 30 caracteres.'
  if (p.idProfissionalResponsavel === null || p.idProfissionalResponsavel === undefined)
    c.idProfissionalResponsavel = 'Selecione o profissional responsável.'
  else if (!(Number(p.idProfissionalResponsavel) > 0))
    c.idProfissionalResponsavel = 'Selecione um profissional válido.'

  r('periodoLetivo', { obrigatorio: true, max: LIMITES.periodoLetivo })
  r('datasAtendimentoAnamnese', { obrigatorio: true })
  r('origemEncaminhamento', { obrigatorio: true, max: LIMITES.origemEncaminhamento })
  if (!c.origemEncaminhamento && !ORIGENS.includes(limpar(p.origemEncaminhamento)))
    c.origemEncaminhamento = 'Selecione uma origem válida.'
  r('origemEncaminhamentoOutro', { max: LIMITES.origemEncaminhamentoOutro })
  r('motivoPrincipal', { obrigatorio: true })
  r('deficienciaNecessidadeInformada', { obrigatorio: true })
  r('docsComprobatoriosFlagQuais', { obrigatorio: true })
  r('condicaoAssociadaFlagQuais', { obrigatorio: true })
  r('medicacaoContinuaFlagQuais', { obrigatorio: true })
  simDescrito('docsComprobatoriosFlagQuais', 'documentos')
  simDescrito('condicaoAssociadaFlagQuais', 'condições')
  simDescrito('medicacaoContinuaFlagQuais', 'medicamentos')
  if (limpar(p.origemEncaminhamento) === 'Outro' && !limpar(p.origemEncaminhamentoOutro))
    c.origemOutroInformada = 'Descreva a origem quando selecionar Outro.'
  return c
}

const CHAVES_PROFISSIONAIS = ['idProfissionalResponsavel', 'idPsicopedagogoAssinatura', 'idCoordenadorClaiAssinatura']

function rotasEstudosCaso(db, metodo, rota, url, corpo) {
  if (metodo === 'GET' && rota === '/estudos-caso') {
    const matricula = (url.searchParams.get('matricula') ?? '').trim()
    return json(
      db.estudosCaso
        .filter((e) => !matricula || e.matriculaEstudante === matricula)
        .sort((a, b) => b.idEstudoCaso - a.idEstudoCaso)
        .map((e) => resumoEstudoCaso(db, e)),
    )
  }

  if (metodo === 'GET' && rota === '/estudos-caso/profissionais') {
    return json(
      [...db.profissionais].sort((a, b) => a.nomeProfissional.localeCompare(b.nomeProfissional, 'pt-BR')),
    )
  }

  if (metodo === 'POST' && rota === '/estudos-caso') {
    const campos = validarAbertura(corpo)
    if (Object.keys(campos).length) return revisarCampos(campos)
    const estudante = db.estudantes.find((e) => e.matricula === limpar(corpo.matriculaEstudante))
    if (!estudante) return naoEncontrado('Estudante não encontrado.')
    const profissional = db.profissionais.find((p) => p.idProfissional === Number(corpo.idProfissionalResponsavel))
    if (!profissional) return dadosInvalidos('Profissional responsável não encontrado.')

    const novo = {
      idEstudoCaso: db.proximoIdEstudoCaso++,
      matriculaEstudante: estudante.matricula,
      campos: Object.fromEntries(CAMPOS_TEXTO_ESTUDO_CASO.map((chave) => [chave, null])),
      profissionais: {
        idProfissionalResponsavel: profissional.idProfissional,
        idPsicopedagogoAssinatura: null,
        idCoordenadorClaiAssinatura: null,
      },
      arquivado: false,
      dataArquivamento: null,
      motivoArquivamento: null,
      trancado: false,
      dataTrancamento: null,
      justificativaTrancamento: null,
      dataFechamento: null,
    }
    for (const chave of CAMPOS_ABERTURA_API) novo.campos[chave] = limpar(corpo[chave])
    if (novo.campos.origemEncaminhamento !== 'Outro') novo.campos.origemEncaminhamentoOutro = null
    db.estudosCaso.push(novo)
    salvarDb()
    return json(
      {
        idEstudoCaso: novo.idEstudoCaso,
        matriculaEstudante: novo.matriculaEstudante,
        periodoLetivo: novo.campos.periodoLetivo,
        profissionalResponsavel: profissional,
        status: 'EM_ANDAMENTO',
        statusDescricao: 'Em andamento',
      },
      201,
    )
  }

  const rotaEstudo = rota.match(/^\/estudos-caso\/(\d+)(\/[a-z]+)?(?:\/(\d+))?(?:\/([a-z]+))?$/)
  if (!rotaEstudo) return null
  const id = Number(rotaEstudo[1])
  const sub = rotaEstudo[2] ?? ''
  const estudo = db.estudosCaso.find((e) => e.idEstudoCaso === id)
  const naoAchou = () => naoEncontrado('Estudo de caso não encontrado.')

  if (sub === '') {
    if (metodo === 'GET') return estudo ? json(edicaoEstudoCaso(db, estudo)) : naoAchou()
    if (metodo === 'PUT') return atualizarEstudo(db, estudo, corpo) ?? naoAchou()
    return null
  }

  if (sub === '/situacao' && metodo === 'GET') return estudo ? json(situacaoEstudoCaso(estudo)) : naoAchou()

  if (metodo === 'PATCH' && sub === '/arquivar') {
    const motivo = limpar(corpo.motivo)
    if (!motivo) return revisarCampos({ motivo: 'Informe o motivo do arquivamento.' })
    if (!estudo) return naoAchou()
    if (estudo.arquivado) return conflito('Estudo de caso já está arquivado.')
    Object.assign(estudo, { arquivado: true, dataArquivamento: agoraISO(), motivoArquivamento: motivo })
    salvarDb()
    return json(situacaoEstudoCaso(estudo))
  }
  if (metodo === 'PATCH' && sub === '/desarquivar') {
    if (!estudo) return naoAchou()
    if (!estudo.arquivado) return conflito('Estudo de caso não está arquivado.')
    Object.assign(estudo, { arquivado: false, dataArquivamento: null, motivoArquivamento: null })
    salvarDb()
    return json(situacaoEstudoCaso(estudo))
  }
  if (metodo === 'PATCH' && sub === '/trancar') {
    const justificativa = limpar(corpo.justificativa)
    if (!justificativa) return revisarCampos({ justificativa: 'Informe a justificativa do trancamento.' })
    if (!estudo) return naoAchou()
    if (estudo.arquivado) return conflito('Estudo de caso arquivado não pode ser trancado.')
    if (estudo.trancado) return conflito('Estudo de caso já está trancado.')
    if (estudo.dataFechamento) return conflito('Estudo de caso finalizado não pode ser trancado.')
    Object.assign(estudo, { trancado: true, dataTrancamento: agoraISO(), justificativaTrancamento: justificativa })
    salvarDb()
    return json(situacaoEstudoCaso(estudo))
  }

  if (sub === '/documentos') return rotasDocumentos(db, metodo, estudo, id, rotaEstudo[3], rotaEstudo[4], corpo)

  return null
}

// Campos que a abertura grava (os demais ficam vazios até a edição).
const CAMPOS_ABERTURA_API = [
  'periodoLetivo', 'datasAtendimentoAnamnese', 'origemEncaminhamento', 'origemEncaminhamentoOutro',
  'motivoPrincipal', 'demandaEstudante', 'demandaFamiliaResponsavel', 'demandaEquipeEscolar',
  'deficienciaNecessidadeInformada', 'docsComprobatoriosFlagQuais', 'condicaoAssociadaFlagQuais',
  'medicacaoContinuaFlagQuais',
]

/** PUT /estudos-caso/:id (AtualizacaoEstudoCasoService). Devolve null quando o estudo não existe. */
function atualizarEstudo(db, estudo, corpo) {
  if (!estudo) return null
  const motivo = motivoBloqueio(estudo)
  if (motivo) return conflito(motivo)

  const novosCampos = corpo.campos ?? {}
  const novasRefs = corpo.profissionais ?? {}
  const erros = {}
  if (!Object.keys(novosCampos).length && !Object.keys(novasRefs).length) {
    erros.atualizacao = 'Informe ao menos um campo para atualizar.'
  }

  const campos = { ...estudo.campos }
  for (const [chave, valor] of Object.entries(novosCampos)) {
    if (!CAMPOS_TEXTO_ESTUDO_CASO.includes(chave)) {
      erros[chave] = 'Campo não editável nesta tarefa.'
      continue
    }
    const normalizado = limpar(valor)
    if (normalizado && LIMITES[chave] && normalizado.length > LIMITES[chave]) {
      erros[chave] = `Use no máximo ${LIMITES[chave]} caracteres.`
    }
    campos[chave] = normalizado
  }
  const referencias = { ...estudo.profissionais }
  for (const [chave, valor] of Object.entries(novasRefs)) {
    if (!CHAVES_PROFISSIONAIS.includes(chave)) erros[chave] = 'Referência não editável nesta tarefa.'
    else referencias[chave] = valor
  }
  if (Object.keys(erros).length) return revisarCampos(erros)

  const obrigatorios = validarAbertura({
    matriculaEstudante: estudo.matriculaEstudante,
    idProfissionalResponsavel: referencias.idProfissionalResponsavel,
    ...Object.fromEntries(CAMPOS_ABERTURA_API.map((chave) => [chave, campos[chave]])),
  })
  for (const [chave, mensagem] of Object.entries(obrigatorios)) {
    const campo = chave === 'origemOutroInformada' ? 'origemEncaminhamentoOutro' : chave
    erros[campo] ??= mensagem
  }
  for (const [chave, valor] of Object.entries(referencias)) {
    if (valor !== null && valor !== undefined && (!(valor > 0) || !db.profissionais.some((p) => p.idProfissional === valor))) {
      erros[chave] ??= 'Selecione um profissional existente e válido.'
    }
  }
  if (Object.keys(erros).length) return revisarCampos(erros)

  if (campos.origemEncaminhamento !== 'Outro') campos.origemEncaminhamentoOutro = null
  estudo.campos = campos
  estudo.profissionais = referencias
  salvarDb()
  return json(edicaoEstudoCaso(db, estudo))
}

// --- documentos do estudo de caso -----------------------------------------------------------

const TIPOS_DOCUMENTO = {
  pdf: 'application/pdf',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
}
const ASSINATURAS = {
  pdf: [0x25, 0x50, 0x44, 0x46, 0x2d],
  jpg: [0xff, 0xd8, 0xff],
  jpeg: [0xff, 0xd8, 0xff],
  png: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
  doc: [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1],
  docx: [0x50, 0x4b, 0x03, 0x04],
}
const TAMANHO_MAXIMO = 10 * 1024 * 1024

// O conteúdo dos arquivos fica só na memória desta aba: o localStorage é pequeno demais.
const conteudos = new Map()

function validarArquivo(nomeOriginal, bytes) {
  if (!bytes.length) return 'Selecione um arquivo não vazio.'
  if (bytes.length > TAMANHO_MAXIMO) return 'Cada arquivo deve ter no máximo 10 MB.'
  // eslint-disable-next-line no-control-regex
  const nome = String(nomeOriginal ?? '').replace(/\\/g, '/').split('/').pop().replace(/[\u0000-\u001f\u007f]/g, '').trim()
  const extensao = nome.includes('.') ? nome.split('.').pop().toLowerCase() : ''
  if (!nome || nome.length > 255 || !TIPOS_DOCUMENTO[extensao])
    return 'Use nome de até 255 caracteres e formato PDF, JPG, PNG, DOC ou DOCX.'
  const assinatura = ASSINATURAS[extensao]
  if (!assinatura.every((byte, i) => bytes[i] === byte))
    return 'O conteúdo do arquivo não corresponde ao formato informado.'
  return { nome, tipo: TIPOS_DOCUMENTO[extensao] }
}

const resumoDocumento = ({ idDocumento, nomeArquivo, tipoMime, tamanhoBytes, dataUpload }) => ({
  idDocumento, nomeArquivo, tipoMime, tamanhoBytes, dataUpload,
})

function rotasDocumentos(db, metodo, estudo, id, idDocumentoTexto, acao, corpo) {
  if (!estudo) return naoEncontrado('Estudo de caso não encontrado.')
  const lista = () =>
    db.documentos.filter((d) => d.idEstudoCaso === id).sort((a, b) => a.idDocumento - b.idDocumento).map(resumoDocumento)
  const bloqueado = Boolean(estudo.arquivado || estudo.trancado || estudo.dataFechamento)

  if (metodo === 'GET' && idDocumentoTexto === undefined) return json(lista())

  if (metodo === 'POST' && idDocumentoTexto === undefined) {
    const arquivos = corpo.arquivos ?? []
    if (arquivos.length === 0 || arquivos.length > 10) return dadosInvalidos('Selecione de 1 a 10 arquivos.')
    if (bloqueado) return conflito('Estudo arquivado, trancado ou finalizado não aceita novos documentos.')
    const validos = []
    for (const arquivo of arquivos) {
      const resultado = validarArquivo(arquivo.nome, arquivo.bytes)
      if (typeof resultado === 'string') return dadosInvalidos(resultado)
      validos.push({ ...resultado, bytes: arquivo.bytes })
    }
    for (const item of validos) {
      const idDocumento = db.proximoIdDocumento++
      db.documentos.push({
        idDocumento, idEstudoCaso: id, nomeArquivo: item.nome, tipoMime: item.tipo,
        tamanhoBytes: item.bytes.length, dataUpload: agoraISO(),
      })
      conteudos.set(idDocumento, item.bytes)
    }
    salvarDb()
    return json(lista(), 201)
  }

  const idDocumento = Number(idDocumentoTexto)
  const indice = db.documentos.findIndex((d) => d.idDocumento === idDocumento && d.idEstudoCaso === id)

  if (metodo === 'DELETE' && acao === undefined) {
    if (bloqueado) return conflito('Estudo arquivado, trancado ou finalizado não aceita remoção de documentos.')
    if (indice < 0) return naoEncontrado('Documento não encontrado neste estudo de caso.')
    db.documentos.splice(indice, 1)
    conteudos.delete(idDocumento)
    salvarDb()
    return new Response(null, { status: 204 })
  }

  if (metodo === 'GET' && (acao === 'visualizar' || acao === 'download')) {
    if (indice < 0) return naoEncontrado('Documento não encontrado neste estudo de caso.')
    const doc = db.documentos[indice]
    const bytes = conteudos.get(idDocumento)
    // Depois de recarregar a página o conteúdo original não existe mais: entrega um texto explicativo.
    const corpoResposta = bytes ?? new TextEncoder().encode(
      `Arquivo de demonstração: o conteúdo de "${doc.nomeArquivo}" não é guardado depois de recarregar a página.`,
    )
    const tipo = bytes ? doc.tipoMime : 'text/plain; charset=utf-8'
    return new Response(corpoResposta, { status: 200, headers: { 'Content-Type': tipo } })
  }

  return null
}

// --- planos de ação -------------------------------------------------------------------------

const msgPlano = {
  obrigatorio: 'não deve estar em branco',
  maximo: (n) => `tamanho deve ser entre 0 e ${n}`,
}

const CAMPOS_PLANO = [
  'comorbidadeRelevanteFlagQuais',
  'medicacaoContinuaFlagQuais',
  'frequentaServicosApoioFlagQuais',
  'apresentouDocsComprobatoriosFlagQuais',
  'identificacaoNecessidadesConsideracoes',
  'relatoAvancosDificuldadesPotencialidades',
  'principaisDemandasCaso',
  'propostasIniciaisIntervencao',
]

function validarDadosPlano(d, prefixo = '') {
  const c = {}
  const alvo = d ?? {}
  const marcar = (chave, opcoes) => {
    const parcial = {}
    regra(parcial, chave, alvo[chave], { ...opcoes, mensagens: msgPlano })
    if (parcial[chave]) c[`${prefixo}${chave}`] = parcial[chave]
  }
  marcar('periodoLetivo', { obrigatorio: true, max: 20 })
  for (const chave of CAMPOS_PLANO) marcar(chave, { obrigatorio: true })
  return c
}

function montarDadosPlano(d) {
  return {
    periodoLetivo: d.periodoLetivo,
    ...Object.fromEntries(CAMPOS_PLANO.map((chave) => [chave, d[chave]])),
    assinaturaCoordenadorClai: d.assinaturaCoordenadorClai ?? null,
  }
}

function hojeISO() {
  return new Date().toLocaleDateString('en-CA') // AAAA-MM-DD, no fuso local
}

function rotasPlanos(db, metodo, rota, corpo) {
  if (metodo === 'GET' && rota === '/planos-acao') {
    return json([...db.planosAcao].sort((a, b) => b.idPlanoAcao - a.idPlanoAcao))
  }

  if (metodo === 'POST' && rota === '/planos-acao') {
    const campos = {}
    if (corpo.idEstudoCaso === null || corpo.idEstudoCaso === undefined) campos.idEstudoCaso = 'não deve ser nulo'
    else if (!(Number(corpo.idEstudoCaso) > 0)) campos.idEstudoCaso = 'deve ser maior que 0'
    if (!corpo.dados) campos.dados = 'não deve ser nulo'
    else Object.assign(campos, validarDadosPlano(corpo.dados, 'dados.'))
    if (Object.keys(campos).length) return revisarCampos(campos)

    const estudo = db.estudosCaso.find((e) => e.idEstudoCaso === Number(corpo.idEstudoCaso))
    if (!estudo) return naoEncontrado('Estudo de caso não encontrado.')
    const plano = {
      idPlanoAcao: db.proximoIdPlanoAcao++,
      matriculaEstudante: estudo.matriculaEstudante,
      idEstudoCaso: estudo.idEstudoCaso,
      dataEmissao: hojeISO(),
      ...montarDadosPlano(corpo.dados),
    }
    db.planosAcao.push(plano)
    salvarDb()
    return json(plano, 201)
  }

  const um = rota.match(/^\/planos-acao\/(\d+)$/)
  if (um) {
    const id = Number(um[1])
    const indice = db.planosAcao.findIndex((p) => p.idPlanoAcao === id)

    if (metodo === 'PUT') {
      const campos = validarDadosPlano(corpo)
      if (Object.keys(campos).length) return revisarCampos(campos)
      if (indice < 0) return naoEncontrado('Plano de ação não encontrado.')
      db.planosAcao[indice] = { ...db.planosAcao[indice], ...montarDadosPlano(corpo) }
      salvarDb()
      return json(db.planosAcao[indice])
    }

    if (metodo === 'DELETE') {
      if (indice < 0) return naoEncontrado('Plano de ação não encontrado.')
      db.planosAcao.splice(indice, 1)
      salvarDb()
      return new Response(null, { status: 204 })
    }
  }

  return null
}

// --- administração: contas, sessões e resumo ------------------------------------------------

const msgConta = {
  obrigatorio: 'não deve estar em branco',
  maximo: (n) => `tamanho deve ser entre 0 e ${n}`,
}
const PERFIL_INVALIDO = 'Informe USER ou ADMIN.'
const SENHA_LONGA = 'A senha deve ter até 72 bytes em UTF-8.'
const bytesUtf8 = (texto) => new TextEncoder().encode(texto).length

const contaPublica = ({ id, matricula, role, papeisSetoriais, ativa }) => ({
  id, matricula, role, papeisSetoriais, ativa,
})

function ultimoAcesso(db, matricula) {
  const atividades = db.sessoes.filter((s) => s.matricula === matricula).map((s) => s.ultimaAtividadeEm)
  return atividades.length ? atividades.sort().at(-1) : null
}

/** Regras de perfil e papéis (Criacao e Edicao). */
function validarPerfil(p, campos) {
  if (vazio(p.role)) campos.role = msgConta.obrigatorio
  else if (!['USER', 'ADMIN'].includes(p.role)) campos.role = PERFIL_INVALIDO
  if (!Array.isArray(p.papeisSetoriais) || p.papeisSetoriais.length === 0) {
    campos.papeisSetoriais = 'não deve estar vazio'
  } else {
    p.papeisSetoriais.forEach((papel, indice) => {
      if (vazio(papel)) campos[`papeisSetoriais[${indice}]`] = msgConta.obrigatorio
    })
  }
}

function validarSenha(chave, valor, campos) {
  if (vazio(valor)) campos[chave] = msgConta.obrigatorio
  else if (String(valor).length < 8) campos[chave] = 'tamanho deve ser entre 8 e 2147483647'
}

function rotasAdmin(db, metodo, rota, url, corpo) {
  if (!rota.startsWith('/admin/')) return null

  // Autorização: sessão ADMIN; se houver uma conta com a matrícula da sessão, ela precisa estar ativa e ser ADMIN.
  const sessao = sessaoAtual()
  const eu = db.contas.find((c) => c.matricula === sessao.matricula)
  if (sessao.role !== 'ADMIN' || (eu && !(eu.ativa && eu.role === 'ADMIN'))) {
    return problema(403, 'Acesso negado', 'Acesso negado.')
  }
  const meuId = eu?.id ?? -1
  const semConta = () => naoEncontrado('Conta de funcionário não encontrada.')
  const adminsAtivos = () => db.contas.filter((c) => c.ativa && c.role === 'ADMIN').length
  const protegerUltimoAdmin = (conta) =>
    conta.ativa && conta.role === 'ADMIN' && adminsAtivos() === 1
      ? conflito('A operação deve manter ao menos um administrador ativo.')
      : null
  const revogarTodas = (matricula) => {
    for (const s of db.sessoes) if (s.matricula === matricula) s.revogada = true
  }

  if (metodo === 'GET' && rota === '/admin/resumo') {
    const porStatus = {}
    for (const e of db.estudosCaso) porStatus[statusDe(e)] = (porStatus[statusDe(e)] ?? 0) + 1
    return json({
      contas: {
        total: db.contas.length,
        ativas: db.contas.filter((c) => c.ativa).length,
        inativas: db.contas.filter((c) => !c.ativa).length,
        administradores: db.contas.filter((c) => c.role === 'ADMIN').length,
      },
      sessoesAtivas: db.sessoes.filter((s) => !s.revogada).length,
      estudantes: { total: db.estudantes.length },
      estudosCaso: {
        total: db.estudosCaso.length,
        porSituacao: ['EM_ANDAMENTO', 'FINALIZADO', 'TRANCADO', 'ARQUIVADO']
          .filter((situacao) => porStatus[situacao])
          .map((situacao) => ({ situacao, total: porStatus[situacao] })),
      },
      planosAcao: { total: db.planosAcao.length },
    })
  }

  if (metodo === 'GET' && rota === '/admin/contas') {
    const busca = (url.searchParams.get('busca') ?? '').trim().toLowerCase()
    const role = url.searchParams.get('role') ?? ''
    const ativa = url.searchParams.get('ativa') ?? ''
    const pagina = Number(url.searchParams.get('pagina') || 0)
    const tamanho = Number(url.searchParams.get('tamanho') || 20)
    const campos = {}
    if (!['', 'USER', 'ADMIN'].includes(role)) campos.role = PERFIL_INVALIDO
    if (!(Number.isInteger(pagina) && pagina >= 0)) campos.pagina = 'deve ser maior que ou igual à 0'
    if (!(Number.isInteger(tamanho) && tamanho >= 1 && tamanho <= 100)) campos.tamanho = 'deve estar entre 1 e 100'
    if (Object.keys(campos).length) return revisarCampos(campos)

    const filtradas = db.contas
      .filter(
        (c) =>
          (!busca || c.matricula.toLowerCase().includes(busca)) &&
          (!role || c.role === role) &&
          (ativa === '' || String(c.ativa) === ativa),
      )
      .sort((a, b) => a.matricula.localeCompare(b.matricula))
    return json({
      conteudo: filtradas
        .slice(pagina * tamanho, pagina * tamanho + tamanho)
        .map((c) => ({ ...contaPublica(c), ultimoAcessoEm: ultimoAcesso(db, c.matricula) })),
      pagina,
      tamanho,
      total: filtradas.length,
    })
  }

  if (metodo === 'POST' && rota === '/admin/contas') {
    const campos = {}
    const matricula = limpar(corpo.matricula) ?? ''
    if (!matricula) campos.matricula = msgConta.obrigatorio
    else if (matricula.length > 30) campos.matricula = msgConta.maximo(30)
    validarSenha('senha', corpo.senha, campos)
    validarPerfil(corpo, campos)
    if (Object.keys(campos).length) return revisarCampos(campos)
    if (bytesUtf8(corpo.senha) > 72) return revisarCampos({ senha: SENHA_LONGA })
    if (db.contas.some((c) => c.matricula === matricula)) return conflito('Matrícula já cadastrada.')
    const nova = {
      id: db.proximoIdConta++,
      matricula,
      role: corpo.role,
      papeisSetoriais: corpo.papeisSetoriais,
      ativa: true,
    }
    db.contas.push(nova) // a senha não é guardada: o login do modo demonstração aceita qualquer uma
    salvarDb()
    return json(contaPublica(nova), 201)
  }

  const rotaConta = rota.match(/^\/admin\/contas\/(\d+)(\/[a-z]+)?(?:\/([^/]+))?$/)
  if (!rotaConta) return null
  const id = Number(rotaConta[1])
  const sub = rotaConta[2] ?? ''
  const conta = db.contas.find((c) => c.id === id)

  if (metodo === 'PUT' && sub === '') {
    const campos = {}
    validarPerfil(corpo, campos)
    if (Object.keys(campos).length) return revisarCampos(campos)
    if (!conta) return semConta()
    if (conta.role === 'ADMIN' && corpo.role !== 'ADMIN') {
      const bloqueio = protegerUltimoAdmin(conta)
      if (bloqueio) return bloqueio
      if (meuId === id) return conflito('Você não pode retirar de si mesmo o perfil ADMIN.')
    }
    const mudou =
      conta.role !== corpo.role || JSON.stringify(conta.papeisSetoriais) !== JSON.stringify(corpo.papeisSetoriais)
    if (mudou) {
      conta.role = corpo.role
      conta.papeisSetoriais = corpo.papeisSetoriais
      revogarTodas(conta.matricula)
    }
    salvarDb()
    return json(contaPublica(conta))
  }

  if (metodo === 'PATCH' && (sub === '/ativar' || sub === '/desativar')) {
    if (!conta) return semConta()
    const ativar = sub === '/ativar'
    if (!ativar) {
      const bloqueio = protegerUltimoAdmin(conta)
      if (bloqueio) return bloqueio
      if (meuId === id) return conflito('Você não pode desativar sua própria conta.')
    }
    if (conta.ativa !== ativar) {
      conta.ativa = ativar
      if (!ativar) revogarTodas(conta.matricula)
    }
    salvarDb()
    return json(contaPublica(conta))
  }

  if (metodo === 'GET' && sub === '/sessoes') {
    if (!conta) return semConta()
    return json(
      db.sessoes
        .filter((s) => s.matricula === conta.matricula)
        .sort((a, b) => b.criadaEm.localeCompare(a.criadaEm))
        .slice(0, 50)
        .map((s) => ({ id: s.id, criadaEm: s.criadaEm, ultimaAtividadeEm: s.ultimaAtividadeEm, ativa: !s.revogada })),
    )
  }

  if (metodo === 'DELETE' && sub === '/sessoes') {
    if (meuId === id) return conflito('Use Sair para encerrar sua própria sessão.')
    if (!conta) return semConta()
    const alvoSessao = rotaConta[3] ? decodeURIComponent(rotaConta[3]) : null
    if (alvoSessao === null) revogarTodas(conta.matricula)
    else {
      const sessaoAlvo = db.sessoes.find((s) => s.id === alvoSessao && s.matricula === conta.matricula)
      if (!sessaoAlvo) return naoEncontrado('Sessão de funcionário não encontrada.')
      sessaoAlvo.revogada = true
    }
    salvarDb()
    return new Response(null, { status: 204 })
  }

  if (metodo === 'PUT' && sub === '/senha') {
    const campos = {}
    validarSenha('novaSenha', corpo.novaSenha, campos)
    if (Object.keys(campos).length) return revisarCampos(campos)
    if (meuId === id) return conflito('Você não pode redefinir sua própria senha por esta operação.')
    if (bytesUtf8(corpo.novaSenha) > 72) return revisarCampos({ novaSenha: SENHA_LONGA })
    if (!conta) return semConta()
    revogarTodas(conta.matricula) // a senha em si não é guardada no modo demonstração
    salvarDb()
    return new Response(null, { status: 204 })
  }

  return null
}

// --- entrada --------------------------------------------------------------------------------

async function lerCorpo(init) {
  if (init.body instanceof FormData) {
    const arquivos = []
    for (const arquivo of init.body.getAll('arquivos')) {
      if (arquivo instanceof File) {
        arquivos.push({ nome: arquivo.name, bytes: new Uint8Array(await arquivo.arrayBuffer()) })
      }
    }
    return { arquivos }
  }
  if (typeof init.body === 'string') return JSON.parse(init.body)
  return {}
}

export async function mockFetch(caminho, init = {}) {
  await new Promise((resolve) => setTimeout(resolve, ATRASO_MS))
  const metodo = (init.method ?? 'GET').toUpperCase()
  const url = new URL(caminho, 'http://mock.local')
  const rota = url.pathname.replace(/\/$/, '')

  if (!sessaoAtual()) return problema(401, 'Não autenticado', 'Sessão ausente ou expirada.')

  let corpo
  try {
    corpo = await lerCorpo(init)
  } catch {
    return dadosInvalidos('Dados da requisição inválidos.')
  }

  const db = lerDb()
  const resposta =
    rotasEstudantes(db, metodo, rota, url, corpo) ??
    rotasEstudosCaso(db, metodo, rota, url, corpo) ??
    rotasPlanos(db, metodo, rota, corpo) ??
    rotasAdmin(db, metodo, rota, url, corpo)
  if (resposta) return resposta

  return problema(404, 'Recurso não encontrado', 'Esta rota ainda não existe no modo demonstração.')
}
