import { useId, useLayoutEffect, useRef } from 'react'
import { Card } from '@/components/card'
import { StateMessage } from '@/components/state-message'
import { Button } from '@/components/ui/button'
import { tituloSecao } from '@/styles/clai'
import type { Conta, PainelConta as Acao } from '@/types/admin'
import { alterarStatusConta } from '@/utils/admin-contas'
import { mensagemAdmin, useEnvioAdmin } from '@/utils/consulta-admin'
import { FormularioConta, FormularioSenha } from './formulario-conta'
import { SessoesConta } from './sessoes-conta'

export function PainelConta({ acao, propria, aoSalvar, aoFechar }: {
  acao: Acao
  propria: boolean
  aoSalvar: () => void
  aoFechar: () => void
}) {
  const id = useId()
  const tituloRef = useRef<HTMLHeadingElement>(null)
  useLayoutEffect(() => { tituloRef.current?.focus() }, [])
  const conta = acao.tipo === 'criar' ? undefined : acao.conta
  const titulos = {
    criar: 'Nova conta',
    editar: 'Editar conta',
    senha: 'Redefinir senha',
    sessoes: 'Sessões da conta',
    status: conta?.ativa ? 'Desativar conta?' : 'Ativar conta?',
  }

  return (
    <Card variant="admin" className="space-y-2 p-4">
      <section aria-labelledby={id} className="space-y-2">
        <h2 id={id} ref={tituloRef} tabIndex={-1} className={tituloSecao}>{titulos[acao.tipo]}</h2>
        {conta && <p>{conta.matricula}</p>}
        {(acao.tipo === 'criar' || acao.tipo === 'editar') &&
          <FormularioConta conta={conta} propria={propria} aoSalvar={aoSalvar} aoFechar={aoFechar} />}
        {acao.tipo === 'senha' && !propria &&
          <FormularioSenha conta={acao.conta} aoSalvar={aoSalvar} aoFechar={aoFechar} />}
        {acao.tipo === 'status' && (!propria || !acao.conta.ativa) &&
          <ConfirmarStatus conta={acao.conta} aoSalvar={aoSalvar} aoFechar={aoFechar} />}
        {acao.tipo === 'sessoes' && <SessoesConta conta={acao.conta} propria={propria} aoFechar={aoFechar} />}
      </section>
    </Card>
  )
}

function ConfirmarStatus({ conta, aoSalvar, aoFechar }: { conta: Conta; aoSalvar: () => void; aoFechar: () => void }) {
  const { enviar, ocupado, erro } = useEnvioAdmin(conta.id)
  return (
    <>
      {conta.ativa && <p>Desativar a conta encerra suas sessões.</p>}
      {erro && <StateMessage kind="error" compact message={mensagemAdmin(erro)} />}
      <div className="flex flex-wrap gap-3">
        <Button type="button" variant="clai" disabled={ocupado}
          onClick={() => void enviar(() => alterarStatusConta(conta.id, !conta.ativa), aoSalvar)}>
          {ocupado ? 'Salvando…' : conta.ativa ? 'Confirmar desativação' : 'Confirmar ativação'}
        </Button>
        <Button type="button" variant="clai-outline" disabled={ocupado} onClick={aoFechar}>Cancelar</Button>
      </div>
    </>
  )
}
