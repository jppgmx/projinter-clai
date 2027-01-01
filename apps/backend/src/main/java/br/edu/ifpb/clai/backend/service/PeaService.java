package br.edu.ifpb.clai.backend.service;

import br.edu.ifpb.clai.backend.entity.RegistroAuditoria.Acao;
import br.edu.ifpb.clai.backend.entity.RegistroAuditoria.Entidade;

import br.edu.ifpb.clai.backend.dto.CriacaoPea;
import br.edu.ifpb.clai.backend.dto.DadosPea;
import br.edu.ifpb.clai.backend.dto.PeaDetalhes;
import br.edu.ifpb.clai.backend.dto.ResumoPea;
import br.edu.ifpb.clai.backend.entity.Pea;
import br.edu.ifpb.clai.backend.entity.Pei;
import br.edu.ifpb.clai.backend.exception.PeaBloqueadoException;
import br.edu.ifpb.clai.backend.exception.PeaNaoEncontradoException;
import br.edu.ifpb.clai.backend.exception.PeiNaoEncontradoException;
import br.edu.ifpb.clai.backend.repository.PeaRepository;
import br.edu.ifpb.clai.backend.repository.PeiRepository;
import java.text.Normalizer;
import java.util.Locale;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class PeaService {
    private final AuditoriaService auditoria;
    private final AcessoEstudanteService acesso;
    private final PeaRepository peas;
    private final PeiRepository peis;

    public PeaService(PeaRepository peas, PeiRepository peis,
            AcessoEstudanteService acesso, AuditoriaService auditoria) {
        this.auditoria = auditoria;
        this.acesso = acesso;
        this.peas = peas;
        this.peis = peis;
    }

    @Transactional
    public PeaDetalhes criar(CriacaoPea pedido) {
        acesso.exigirVinculo(pedido.matriculaEstudante().strip());
        var pei = peis.buscarParaCriarPea(pedido.idPei()).orElseThrow(PeiNaoEncontradoException::new);
        acesso.exigirVinculo(pei.getEstudante().getMatricula());
        if (!pei.getEstudante().getMatricula().equals(pedido.matriculaEstudante().strip())) {
            throw new IllegalArgumentException("O PEI informado não pertence ao estudante selecionado.");
        }
        exigirPeiAtivo(pei);
        var pea = new Pea(pei, pedido.dados().paraConteudo());
        var salvo = peas.saveAndFlush(pea);
        auditoria.registrar(Entidade.PEA, salvo.getId(), Acao.CRIAR);
        return PeaDetalhes.de(salvo);
    }

    public PeaDetalhes consultar(UUID id) {
        var pea = peas.findById(id).orElseThrow(PeaNaoEncontradoException::new);
        acesso.exigirVinculo(pea.getPei().getEstudante().getMatricula());
        return PeaDetalhes.de(pea);
    }

    public Page<ResumoPea> listar(String nome, String matricula, UUID idPei, Boolean ativo,
                                  String componente, Pageable pagina) {
        return peas.consultar(normalizar(nome), matricula.strip().toLowerCase(Locale.ROOT),
                idPei, ativo, normalizar(componente), acesso.filtroUsuario(), pagina);
    }

    @Transactional
    public PeaDetalhes editar(UUID id, DadosPea dados) {
        var pea = buscarParaAlteracao(id);
        exigirPeiAtivo(pea.getPei());
        if (!pea.isAtivo()) {
            throw new PeaBloqueadoException("Reative o PEA antes de editá-lo.");
        }
        pea.atualizar(dados.paraConteudo());
        auditoria.registrar(Entidade.PEA, id, Acao.EDITAR);
        return PeaDetalhes.de(pea);
    }

    @Transactional
    public void desativar(UUID id) {
        var pea = buscarParaAlteracao(id);
        if (pea.isAtivo()) {
            pea.setAtivo(false);
            auditoria.registrar(Entidade.PEA, id, Acao.DESATIVAR);
        }
    }

    @Transactional
    public PeaDetalhes ativar(UUID id) {
        var pea = buscarParaAlteracao(id);
        exigirPeiAtivo(pea.getPei());
        if (!pea.isAtivo()) {
            pea.setAtivo(true);
            auditoria.registrar(Entidade.PEA, id, Acao.ATIVAR);
        }
        return PeaDetalhes.de(pea);
    }

    private Pea buscarParaAlteracao(UUID id) {
        var pea = peas.buscarParaAlteracao(id).orElseThrow(PeaNaoEncontradoException::new);
        acesso.exigirVinculo(pea.getPei().getEstudante().getMatricula());
        return pea;
    }

    private void exigirPeiAtivo(Pei pei) {
        if (!pei.isAtivo()) {
            throw new PeaBloqueadoException("O PEI vinculado precisa estar ativo.");
        }
    }

    private String normalizar(String valor) {
        return Normalizer.normalize(valor.strip().toLowerCase(Locale.ROOT), Normalizer.Form.NFD)
                .replaceAll("\\p{M}+", "");
    }
}
