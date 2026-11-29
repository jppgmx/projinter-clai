package br.edu.ifpb.clai.backend.repositorio;

import br.edu.ifpb.clai.backend.dto.EstudoCasoEdicao;
import br.edu.ifpb.clai.backend.dto.ResumoEstudoCaso;
import br.edu.ifpb.clai.backend.entidade.EstudoCaso;
import br.edu.ifpb.clai.backend.entidade.Profissional;
import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.springframework.stereotype.Repository;

@Repository
public class AtualizacaoEstudoCasoRepository {
    private final EntityManager entityManager;

    public AtualizacaoEstudoCasoRepository(EntityManager entityManager) {
        this.entityManager = entityManager;
    }

    public List<ResumoEstudoCaso> listar(String matricula) {
        String jpql = """
                select ec from EstudoCaso ec join fetch ec.estudante e
                """ + (matricula != null ? " where e.matricula = :matricula" : "")
                + " order by ec.idEstudoCaso desc";
        var query = entityManager.createQuery(jpql, EstudoCaso.class);
        if (matricula != null) {
            query.setParameter("matricula", matricula);
        }
        return query.getResultList().stream().map(ec -> {
            boolean arquivado = ec.isArquivado();
            boolean trancado = ec.isTrancado();
            boolean finalizado = ec.getDataFechamento() != null;
            String status = arquivado ? "ARQUIVADO" : trancado ? "TRANCADO"
                    : finalizado ? "FINALIZADO" : "EM_ANDAMENTO";
            return new ResumoEstudoCaso(ec.getIdEstudoCaso(),
                    ec.getEstudante().getMatricula(), ec.getEstudante().getNomeEstudante(),
                    ec.getPeriodoLetivo(), status, !arquivado && !trancado && !finalizado);
        }).toList();
    }

    public Optional<EstudoCasoEdicao> buscar(Integer id, boolean bloquearParaAtualizacao) {
        LockModeType lock = bloquearParaAtualizacao ? LockModeType.PESSIMISTIC_WRITE : LockModeType.NONE;
        return Optional.ofNullable(entityManager.find(EstudoCaso.class, id, lock)).map(ec -> {
            Map<String, Integer> profissionais = new LinkedHashMap<>();
            profissionais.put("idProfissionalResponsavel",
                    ec.getProfissionalResponsavel() != null ? ec.getProfissionalResponsavel().getIdProfissional() : null);
            profissionais.put("idPsicopedagogoAssinatura",
                    ec.getPsicopedagogoAssinatura() != null ? ec.getPsicopedagogoAssinatura().getIdProfissional() : null);
            profissionais.put("idCoordenadorClaiAssinatura",
                    ec.getCoordenadorClaiAssinatura() != null ? ec.getCoordenadorClaiAssinatura().getIdProfissional() : null);
            return EstudoCasoEdicao.de(ec.getIdEstudoCaso(),
                    ec.getEstudante().getMatricula(),
                    ec.getEstudante().getNomeEstudante(),
                    ec.exportarCampos(),
                    profissionais,
                    ec.isArquivado(),
                    ec.isTrancado(),
                    ec.getDataFechamento());
        });
    }

    public int atualizar(Integer id, Map<String, String> campos, Map<String, Integer> profissionais) {
        EstudoCaso ec = entityManager.find(EstudoCaso.class, id, LockModeType.PESSIMISTIC_WRITE);
        if (ec == null || ec.getDataFechamento() != null || ec.isArquivado() || ec.isTrancado()) {
            return 0;
        }
        ec.aplicarCampos(campos);
        Integer idResp = profissionais.get("idProfissionalResponsavel");
        Integer idPsico = profissionais.get("idPsicopedagogoAssinatura");
        Integer idCoord = profissionais.get("idCoordenadorClaiAssinatura");
        ec.atualizarProfissionais(
                idResp != null ? entityManager.getReference(Profissional.class, idResp) : null,
                idPsico != null ? entityManager.getReference(Profissional.class, idPsico) : null,
                idCoord != null ? entityManager.getReference(Profissional.class, idCoord) : null
        );
        entityManager.flush();
        return 1;
    }
}
