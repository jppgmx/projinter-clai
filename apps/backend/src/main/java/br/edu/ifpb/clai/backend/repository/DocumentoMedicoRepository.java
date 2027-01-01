package br.edu.ifpb.clai.backend.repository;

import br.edu.ifpb.clai.backend.dto.DocumentoConteudo;
import br.edu.ifpb.clai.backend.dto.DocumentoResumo;
import br.edu.ifpb.clai.backend.model.ArquivoMedico;
import br.edu.ifpb.clai.backend.entity.DocumentoMedico;
import br.edu.ifpb.clai.backend.entity.EstudoCaso;
import jakarta.persistence.EntityManager;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Repository;

@Repository
public class DocumentoMedicoRepository {
    private final EntityManager entityManager;

    public DocumentoMedicoRepository(EntityManager entityManager) {
        this.entityManager = entityManager;
    }

    public List<DocumentoResumo> listar(Integer estudo) {
        return entityManager.createQuery("""
                select new br.edu.ifpb.clai.backend.dto.DocumentoResumo(
                    d.idDocumento, d.nomeArquivo, d.tipoMime, d.tamanhoBytes, d.dataUpload
                )
                from DocumentoMedico d
                where d.estudoCaso.idEstudoCaso = :estudo
                order by d.idDocumento
                """, DocumentoResumo.class)
                .setParameter("estudo", estudo)
                .getResultList();
    }

    public Integer salvar(Integer estudo, ArquivoMedico arquivo) {
        EstudoCaso referencia = entityManager.getReference(EstudoCaso.class, estudo);
        var documento = new DocumentoMedico(referencia, arquivo);
        entityManager.persist(documento);
        entityManager.flush();
        return documento.getIdDocumento();
    }

    public int remover(Integer estudo, Integer documento) {
        return entityManager.createQuery("""
                delete from DocumentoMedico d
                where d.idDocumento = :documento and d.estudoCaso.idEstudoCaso = :estudo
                """)
                .setParameter("documento", documento)
                .setParameter("estudo", estudo)
                .executeUpdate();
    }

    public Optional<DocumentoConteudo> buscar(Integer estudo, Integer documento) {
        return entityManager.createQuery("""
                select new br.edu.ifpb.clai.backend.dto.DocumentoConteudo(
                    d.nomeArquivo, d.tipoMime, d.conteudo
                )
                from DocumentoMedico d
                where d.idDocumento = :documento and d.estudoCaso.idEstudoCaso = :estudo
                """, DocumentoConteudo.class)
                .setParameter("documento", documento)
                .setParameter("estudo", estudo)
                .getResultStream().findFirst();
    }
}
