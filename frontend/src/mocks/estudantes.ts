import type { Curso, Estudante } from '@/types/estudantes'

export const CURSOS: Curso[] = [
  { idCurso: 1, nomeCurso: 'Engenharia de Software' },
  { idCurso: 2, nomeCurso: 'Pedagogia' },
  { idCurso: 3, nomeCurso: 'Direito' },
]

export const ESTUDANTES: Estudante[] = [
  {
    matricula: '2024001', nomeEstudante: 'Ana Beatriz Souza', curso: CURSOS[0], turma: 'A',
    periodoIngresso: '2024.1', dataNascimentoIdade: '15/04/2005 (21 anos)',
    telefoneEstudante: '(83) 90000-0001', emailEstudante: 'ana@exemplo.com',
    nomeResponsavel: 'Carla Souza', grauParentesco: 'Mãe',
    telefoneResponsavel: '(83) 90000-0002', emailResponsavel: 'carla@exemplo.com',
  },
  {
    matricula: '2024002', nomeEstudante: 'Bruno Lima', curso: CURSOS[1], turma: 'B',
    periodoIngresso: '2024.1', dataNascimentoIdade: '02/09/2003 (23 anos)',
    telefoneEstudante: null, emailEstudante: null,
    nomeResponsavel: null, grauParentesco: null, telefoneResponsavel: null, emailResponsavel: null,
  },
  {
    matricula: '2023005', nomeEstudante: 'Camila Ferreira', curso: CURSOS[2], turma: 'A',
    periodoIngresso: '2023.2', dataNascimentoIdade: '30/01/2006 (20 anos)',
    telefoneEstudante: '(83) 90000-0005', emailEstudante: 'camila@exemplo.com',
    nomeResponsavel: null, grauParentesco: null, telefoneResponsavel: null, emailResponsavel: null,
  },
  {
    matricula: '2025010', nomeEstudante: 'Diego Martins', curso: CURSOS[0], turma: 'C',
    periodoIngresso: '2025.1', dataNascimentoIdade: '11/07/2007 (19 anos)',
    telefoneEstudante: null, emailEstudante: null,
    nomeResponsavel: 'Rita Martins', grauParentesco: 'Tia',
    telefoneResponsavel: null, emailResponsavel: null,
  },
]
