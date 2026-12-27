// Dados falsos até o backend ter o endpoint de avisos. Mantém a forma de uso (funções
// assíncronas e assinatura de mudanças) para trocar por fetch depois sem mexer nos componentes.

export const TIPOS_AVISO = ['URGENTE', 'IMPORTANTE']
const TITULO_MAX = 80
const MENSAGEM_MAX = 500

let estado = {
  avisos: [
    {
      id: 2,
      titulo: 'Sistema em manutenção',
      mensagem: 'O CLAI ficará indisponível amanhã, das 22h às 23h, para atualização.',
      tipo: 'URGENTE',
      autor: 'admin.ti',
      criadoEm: '2026-12-18T16:30:00',
    },
    {
      id: 1,
      titulo: 'Período de matrícula',
      mensagem: 'As matrículas do semestre 2026.2 começam na próxima segunda-feira.',
      tipo: 'IMPORTANTE',
      autor: 'admin.coordenacao',
      criadoEm: '2026-12-15T09:00:00',
    },
  ],
  // leitura por usuário: { [matricula]: [ids lidos] }
  lidos: {},
}
let proximoId = 3
const ouvintes = new Set()

function atualizar(proximo) {
  estado = proximo
  ouvintes.forEach((fn) => fn())
}

export function subscribe(fn) {
  ouvintes.add(fn)
  return () => ouvintes.delete(fn)
}

export function getEstado() {
  return estado
}

export async function enviarAviso({ titulo, mensagem, tipo }, autor) {
  const tituloLimpo = (titulo ?? '').trim()
  const mensagemLimpa = (mensagem ?? '').trim()

  if (!tituloLimpo) throw new Error('Informe um título para o aviso.')
  if (tituloLimpo.length > TITULO_MAX) throw new Error(`O título pode ter até ${TITULO_MAX} caracteres.`)
  if (!mensagemLimpa) throw new Error('Escreva a mensagem do aviso.')
  if (mensagemLimpa.length > MENSAGEM_MAX) throw new Error(`A mensagem pode ter até ${MENSAGEM_MAX} caracteres.`)
  if (!TIPOS_AVISO.includes(tipo)) throw new Error('Tipo de aviso inválido.')

  const aviso = {
    id: proximoId++,
    titulo: tituloLimpo,
    mensagem: mensagemLimpa,
    tipo,
    autor,
    criadoEm: new Date().toISOString(),
  }
  atualizar({ ...estado, avisos: [aviso, ...estado.avisos] })
  return aviso
}

export function marcarComoLida(matricula, id) {
  const lidos = estado.lidos[matricula] ?? []
  if (lidos.includes(id)) return
  atualizar({ ...estado, lidos: { ...estado.lidos, [matricula]: [...lidos, id] } })
}

export function marcarTodasComoLidas(matricula) {
  atualizar({
    ...estado,
    lidos: { ...estado.lidos, [matricula]: estado.avisos.map((aviso) => aviso.id) },
  })
}