package br.edu.ifpb.clai.backend.service;

import br.edu.ifpb.clai.backend.dto.CriacaoRai;
import br.edu.ifpb.clai.backend.dto.DadosRai;
import br.edu.ifpb.clai.backend.dto.RaiDetalhes;
import br.edu.ifpb.clai.backend.dto.ResumoRai;
import br.edu.ifpb.clai.backend.entity.Pea;
import br.edu.ifpb.clai.backend.entity.Rai;
import br.edu.ifpb.clai.backend.exception.PeaNaoEncontradoException;
import br.edu.ifpb.clai.backend.exception.RaiBloqueadoException;
import br.edu.ifpb.clai.backend.exception.RaiNaoEncontradoException;
import br.edu.ifpb.clai.backend.repository.PeaRepository;
import br.edu.ifpb.clai.backend.repository.RaiRepository;
import java.text.Normalizer;
import java.util.Locale;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class RaiService {
    private final RaiRepository rais;
    private final PeaRepository peas;

    public RaiService(RaiRepository rais, PeaRepository peas) {
        this.rais = rais;
        this.peas = peas;
    }

    @Transactional
    public RaiDetalhes criar(CriacaoRai pedido) {
        var pea = peas.buscarParaAlteracao(pedido.idPea()).orElseThrow(PeaNaoEncontradoException::new);
        if (!pea.getPei().getEstudante().getMatricula().equals(pedido.matriculaEstudante().strip())) {
            throw new IllegalArgumentException("O PEA informado não pertence ao estudante selecionado.");
        }
        exigirPlanosAtivos(pea);
        if (rais.existsByPeaId(pea.getId())) {
            throw new RaiBloqueadoException("Já existe um RAI para este PEA. Consulte o relatório existente.");
        }
        var rai = new Rai(pea);
        pedido.dados().aplicarEm(rai);
        return RaiDetalhes.de(rais.saveAndFlush(rai));
    }

    public RaiDetalhes consultar(UUID id) {
        return RaiDetalhes.de(rais.findById(id).orElseThrow(RaiNaoEncontradoException::new));
    }

    public Page<ResumoRai> listar(String nome, String matricula, UUID idPei, UUID idPea,
                                  Boolean ativo, Pageable pagina) {
        String termo = Normalizer.normalize(nome.strip().toLowerCase(Locale.ROOT), Normalizer.Form.NFD)
                .replaceAll("\\p{M}+", "");
        return rais.consultar(termo, matricula.strip().toLowerCase(Locale.ROOT), idPei, idPea, ativo, pagina);
    }

    @Transactional
    public RaiDetalhes editar(UUID id, DadosRai dados) {
        var rai = buscarParaAlteracao(id);
        exigirPlanosAtivos(rai.getPea());
        if (!rai.isAtivo()) {
            throw new RaiBloqueadoException("Reative o RAI antes de editá-lo.");
        }
        dados.aplicarEm(rai);
        return RaiDetalhes.de(rai);
    }

    @Transactional
    public void desativar(UUID id) {
        buscarParaAlteracao(id).setAtivo(false);
    }

    @Transactional
    public RaiDetalhes ativar(UUID id) {
        var rai = buscarParaAlteracao(id);
        exigirPlanosAtivos(rai.getPea());
        if (rai.isAtivo()) {
            throw new RaiBloqueadoException("O RAI já está ativo.");
        }
        rai.setAtivo(true);
        return RaiDetalhes.de(rai);
    }

    private Rai buscarParaAlteracao(UUID id) {
        return rais.buscarParaAlteracao(id).orElseThrow(RaiNaoEncontradoException::new);
    }

    private void exigirPlanosAtivos(Pea pea) {
        if (!pea.isAtivo() || !pea.getPei().isAtivo()) {
            throw new RaiBloqueadoException("O PEA e o PEI vinculados precisam estar ativos.");
        }
    }
}
