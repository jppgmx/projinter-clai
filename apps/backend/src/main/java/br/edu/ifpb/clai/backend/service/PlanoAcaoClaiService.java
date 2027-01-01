package br.edu.ifpb.clai.backend.service;

import br.edu.ifpb.clai.backend.entity.RegistroAuditoria.Acao;
import br.edu.ifpb.clai.backend.entity.RegistroAuditoria.Entidade;

import br.edu.ifpb.clai.backend.dto.DadosPlanoAcaoClai;
import br.edu.ifpb.clai.backend.dto.PlanoAcaoClaiDetalhes;
import br.edu.ifpb.clai.backend.entity.PlanoAcaoClai;
import br.edu.ifpb.clai.backend.exception.EstudoCasoNaoEncontradoException;
import br.edu.ifpb.clai.backend.exception.PlanoAcaoClaiNaoEncontradoException;
import br.edu.ifpb.clai.backend.repository.EstudoCasoRepository;
import br.edu.ifpb.clai.backend.repository.PlanoAcaoClaiRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.validation.annotation.Validated;

@Service
@Validated
public class PlanoAcaoClaiService {
    private final AuditoriaService auditoria;
    private final AcessoEstudanteService acesso;
    private final PlanoAcaoClaiRepository planos;
    private final EstudoCasoRepository estudos;

    public PlanoAcaoClaiService(PlanoAcaoClaiRepository planos, EstudoCasoRepository estudos,
            AcessoEstudanteService acesso, AuditoriaService auditoria) {
        this.auditoria = auditoria;
        this.acesso = acesso;
        this.planos = planos;
        this.estudos = estudos;
    }

    @Transactional
    public PlanoAcaoClaiDetalhes criar(@Positive int idEstudoCaso, @NotNull @Valid DadosPlanoAcaoClai dados) {
        var estudo = estudos.buscarPorId(idEstudoCaso).orElseThrow(EstudoCasoNaoEncontradoException::new);
        acesso.exigirVinculo(estudo.getEstudante().getMatricula());
        var plano = new PlanoAcaoClai(estudo.getEstudante(), estudo, dados.periodoLetivo(),
                dados.comorbidadeRelevanteFlagQuais(), dados.medicacaoContinuaFlagQuais(),
                dados.frequentaServicosApoioFlagQuais(), dados.apresentouDocsComprobatoriosFlagQuais(),
                dados.identificacaoNecessidadesConsideracoes(), dados.relatoAvancosDificuldadesPotencialidades(),
                dados.principaisDemandasCaso(), dados.propostasIniciaisIntervencao(), dados.assinaturaCoordenadorClai());
        var salvo = planos.save(plano);
        auditoria.registrar(Entidade.PLANO_ACAO, salvo.getIdPlanoAcao(), Acao.CRIAR);
        return PlanoAcaoClaiDetalhes.de(salvo);
    }

    @Transactional
    public PlanoAcaoClaiDetalhes editar(@Positive int idPlanoAcao, @NotNull @Valid DadosPlanoAcaoClai dados) {
        var plano = buscarParaAlteracao(idPlanoAcao);
        plano.atualizar(dados.periodoLetivo(), dados.comorbidadeRelevanteFlagQuais(),
                dados.medicacaoContinuaFlagQuais(), dados.frequentaServicosApoioFlagQuais(),
                dados.apresentouDocsComprobatoriosFlagQuais(), dados.identificacaoNecessidadesConsideracoes(),
                dados.relatoAvancosDificuldadesPotencialidades(), dados.principaisDemandasCaso(),
                dados.propostasIniciaisIntervencao(), dados.assinaturaCoordenadorClai());
        auditoria.registrar(Entidade.PLANO_ACAO, idPlanoAcao, Acao.EDITAR);
        return PlanoAcaoClaiDetalhes.de(plano);
    }

    @Transactional
    public void deletar(@Positive int idPlanoAcao) {
        planos.delete(buscarParaAlteracao(idPlanoAcao));
        auditoria.registrar(Entidade.PLANO_ACAO, idPlanoAcao, Acao.EXCLUIR);
    }

    @Transactional(readOnly = true)
    public List<PlanoAcaoClaiDetalhes> listar() {
        Long usuarioId = acesso.filtroUsuario();
        boolean incluirDadosClinicos = !acesso.acessoFuncional();
        var ordem = Sort.by(Sort.Direction.DESC, "idPlanoAcao");
        return (usuarioId == null ? planos.findAll(ordem) : planos.listarVinculados(usuarioId, ordem))
                .stream().map(plano -> PlanoAcaoClaiDetalhes.de(plano, incluirDadosClinicos)).toList();
    }

    private PlanoAcaoClai buscarParaAlteracao(int idPlanoAcao) {
        var plano = planos.findByIdPlanoAcao(idPlanoAcao).orElseThrow(PlanoAcaoClaiNaoEncontradoException::new);
        acesso.exigirVinculo(plano.getEstudante().getMatricula());
        return plano;
    }
}
