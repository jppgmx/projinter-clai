package br.edu.ifpb.clai.backend.service;

import br.edu.ifpb.clai.backend.entity.RegistroAuditoria.Acao;
import br.edu.ifpb.clai.backend.entity.RegistroAuditoria.Entidade;

import br.edu.ifpb.clai.backend.dto.CriacaoPei;
import br.edu.ifpb.clai.backend.dto.DadosPei;
import br.edu.ifpb.clai.backend.dto.PeiDetalhes;
import br.edu.ifpb.clai.backend.dto.ResumoPei;
import br.edu.ifpb.clai.backend.entity.Pei;
import br.edu.ifpb.clai.backend.exception.EstudanteNaoEncontradoException;
import br.edu.ifpb.clai.backend.exception.PeiAtivoException;
import br.edu.ifpb.clai.backend.exception.PeiNaoEncontradoException;
import br.edu.ifpb.clai.backend.repository.EstudanteRepository;
import br.edu.ifpb.clai.backend.repository.PeiRepository;
import java.text.Normalizer;
import java.util.Locale;
import java.util.UUID;
import java.util.stream.Stream;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class PeiService {
    private final AuditoriaService auditoria;
    private final AcessoEstudanteService acesso;
    private final PeiRepository peis;
    private final EstudanteRepository estudantes;

    public PeiService(PeiRepository peis, EstudanteRepository estudantes,
            AcessoEstudanteService acesso, AuditoriaService auditoria) {
        this.auditoria = auditoria;
        this.acesso = acesso;
        this.peis = peis;
        this.estudantes = estudantes;
    }

    @Transactional
    public PeiDetalhes criar(CriacaoPei pedido) {
        acesso.exigirVinculo(pedido.matriculaEstudante().strip());
        var estudante = estudantes.buscarComCurso(pedido.matriculaEstudante().strip())
                .orElseThrow(EstudanteNaoEncontradoException::new);
        boolean ativo = !Boolean.FALSE.equals(pedido.ativo());
        if (ativo) verificarDisponibilidade(estudante.getMatricula());
        var pei = new Pei(estudante, pedido.periodoLetivo().strip(), ativo);
        preencher(pei, pedido.dados());
        var salvo = peis.saveAndFlush(pei);
        auditoria.registrar(Entidade.PEI, salvo.getId(), Acao.CRIAR);
        return PeiDetalhes.de(salvo);
    }

    public Page<ResumoPei> listar(String nome, String matricula, Boolean ativo, Pageable pagina) {
        String termo = Normalizer.normalize(nome.strip().toLowerCase(Locale.ROOT), Normalizer.Form.NFD)
                .replaceAll("\\p{M}+", "");
        return peis.consultar(termo, matricula.strip().toLowerCase(Locale.ROOT), ativo, acesso.filtroUsuario(), pagina);
    }

    public PeiDetalhes consultar(UUID id) {
        return PeiDetalhes.de(buscar(id));
    }

    @Transactional
    public PeiDetalhes editar(UUID id, DadosPei dados) {
        var pei = buscar(id);
        preencher(pei, dados);
        auditoria.registrar(Entidade.PEI, id, Acao.EDITAR);
        return PeiDetalhes.de(pei);
    }

    @Transactional
    public void desativar(UUID id) {
        var pei = buscar(id);
        if (pei.isAtivo()) {
            pei.setAtivo(false);
            auditoria.registrar(Entidade.PEI, id, Acao.DESATIVAR);
        }
    }

    @Transactional
    public PeiDetalhes ativar(UUID id) {
        var pei = buscar(id);
        if (!pei.isAtivo()) {
            verificarDisponibilidade(pei.getEstudante().getMatricula());
            pei.setAtivo(true);
            peis.flush();
            auditoria.registrar(Entidade.PEI, id, Acao.ATIVAR);
        }
        return PeiDetalhes.de(pei);
    }

    private Pei buscar(UUID id) {
        var pei = peis.findById(id).orElseThrow(PeiNaoEncontradoException::new);
        acesso.exigirVinculo(pei.getEstudante().getMatricula());
        return pei;
    }

    private void verificarDisponibilidade(String matricula) {
        if (peis.existsByEstudanteMatriculaAndAtivoTrue(matricula)) {
            throw new PeiAtivoException();
        }
    }

    private void exigirSecao(String informado, String atual, String mensagem) {
        String valor = informado == null ? atual : informado;
        if (valor == null || valor.isBlank()) {
            throw new IllegalArgumentException(mensagem);
        }
    }

    private void preencher(Pei pei, DadosPei dados) {
        if (Stream.of(dados.historico(), dados.necessidadesEspecificas(), dados.conhecimentosHabilidadesInteresses(),
                dados.dificuldadesApresentadas(), dados.propostasAdaptacoes())
                .allMatch(valor -> valor == null || valor.isBlank())) {
            throw new IllegalArgumentException("As cinco seções do PEI são obrigatórias.");
        }
        exigirSecao(dados.historico(), pei.getHistorico(), "Informe o histórico do estudante.");
        exigirSecao(dados.necessidadesEspecificas(), pei.getNecessidadesEspecificas(),
                "Informe as necessidades específicas.");
        exigirSecao(dados.conhecimentosHabilidadesInteresses(), pei.getConhecimentosHabilidadesInteresses(),
                "Informe os conhecimentos, habilidades e interesses do estudante.");
        exigirSecao(dados.dificuldadesApresentadas(), pei.getDificuldadesApresentadas(),
                "Informe as dificuldades apresentadas.");
        exigirSecao(dados.propostasAdaptacoes(), pei.getPropostasAdaptacoes(),
                "Informe as propostas de adaptações curriculares.");
        pei.atualizar(dados.historico(), dados.necessidadesEspecificas(), dados.conhecimentosHabilidadesInteresses(),
                dados.dificuldadesApresentadas(), dados.propostasAdaptacoes());
    }
}
