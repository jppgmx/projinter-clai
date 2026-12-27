import { useQuery } from '@tanstack/react-query'
import { estudantesApi } from '@/services/estudantesService'
import { estudosCasoApi } from '@/services/estudosCasoService'
export function useDashboard() {return {students: useQuery({ queryKey: ['estudantes', ''], queryFn: () => estudantesApi.consultar() }),studies: useQuery({queryKey: ['estudos-caso', 'lista', ''],queryFn: () => estudosCasoApi.listar(''),}),}}
