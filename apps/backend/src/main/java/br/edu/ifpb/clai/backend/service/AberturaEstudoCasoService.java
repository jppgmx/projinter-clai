package br.edu.ifpb.clai.backend.service;

import br.edu.ifpb.clai.backend.entity.RegistroAuditoria.Acao;
import br.edu.ifpb.clai.backend.entity.RegistroAuditoria.Entidade;

import br.edu.ifpb.clai.backend.dto.AberturaEstudoCaso;
import br.edu.ifpb.clai.backend.dto.EstudoCasoAberto;
import br.edu.ifpb.clai.backend.dto.ProfissionalResponsavel;
import br.edu.ifpb.clai.backend.entity.EstudoCaso;
import br.edu.ifpb.clai.backend.exception.EstudanteNaoEncontradoException;
import br.edu.ifpb.clai.backend.exception.ProfissionalNaoEncontradoException;
import br.edu.ifpb.clai.backend.repository.EstudanteRepository;
import br.edu.ifpb.clai.backend.repository.EstudoCasoRepository;
import br.edu.ifpb.clai.backend.repository.ProfissionalRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class AberturaEstudoCasoService {
    private final AuditoriaService auditoria;
    private final AcessoEstudanteService acesso;
    private final EstudanteRepository estudantes;
    private final ProfissionalRepository profissionais;
    private final EstudoCasoRepository estudos;

    public AberturaEstudoCasoService(EstudanteRepository estudantes,
            ProfissionalRepository profissionais, EstudoCasoRepository estudos,
            AcessoEstudanteService acesso, AuditoriaService auditoria) {
        this.auditoria = auditoria;
        this.acesso = acesso;
        this.estudantes = estudantes;
        this.profissionais = profissionais;
        this.estudos = estudos;
    }

    @Transactional(readOnly = true)
    public List<ProfissionalResponsavel> listarProfissionais() {
        return profissionais.findAllByOrderByNomeProfissionalAsc().stream()
                .map(ProfissionalResponsavel::de).toList();
    }

    @Transactional
    public EstudoCasoAberto abrir(AberturaEstudoCaso dados) {
        acesso.exigirVinculo(dados.matriculaEstudante());
        var estudante = estudantes.buscarComCurso(dados.matriculaEstudante())
                .orElseThrow(EstudanteNaoEncontradoException::new);
        var profissional = profissionais.findById(dados.idProfissionalResponsavel())
                .orElseThrow(ProfissionalNaoEncontradoException::new);
        var estudo = new EstudoCaso(estudante, profissional,
                dados.periodoLetivo(), dados.datasAtendimentoAnamnese(), dados.origemEncaminhamento(),
                dados.origemEncaminhamentoOutro(), dados.motivoPrincipal(), dados.demandaEstudante(),
                dados.demandaFamiliaResponsavel(), dados.demandaEquipeEscolar(),
                dados.deficienciaNecessidadeInformada(), dados.docsComprobatoriosFlagQuais(),
                dados.condicaoAssociadaFlagQuais(), dados.medicacaoContinuaFlagQuais());
        estudos.cadastrar(estudo);
        auditoria.registrar(Entidade.ESTUDO_CASO, estudo.getIdEstudoCaso(), Acao.CRIAR);
        return EstudoCasoAberto.de(estudo);
    }
}
