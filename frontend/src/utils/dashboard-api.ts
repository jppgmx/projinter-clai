import { useQuery } from '@tanstack/react-query'
import { listarResumosEstudantes } from '@/utils/estudantes'
import { listarEstudos } from '@/utils/estudos-caso'

export function useDashboard() {
  const students = useQuery({ queryKey: ['estudantes', ''], queryFn: () => listarResumosEstudantes() })
  const studies = useQuery({
    queryKey: ['estudos-caso'],
    queryFn: listarEstudos,
    select: (dados) => [...dados].sort((a, b) => b.idEstudoCaso - a.idEstudoCaso),
  })
  return { students, studies }
}
