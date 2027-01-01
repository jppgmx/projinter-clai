package br.edu.ifpb.clai.backend.service;

import br.edu.ifpb.clai.backend.entity.RegistroAuditoria.Acao;
import br.edu.ifpb.clai.backend.entity.RegistroAuditoria.Entidade;

import br.edu.ifpb.clai.backend.dto.DocumentoResumo;
import br.edu.ifpb.clai.backend.dto.DocumentoConteudo;
import br.edu.ifpb.clai.backend.model.ArquivoMedico;
import br.edu.ifpb.clai.backend.exception.*;
import br.edu.ifpb.clai.backend.repository.DocumentoMedicoRepository;
import br.edu.ifpb.clai.backend.repository.SituacaoEstudoCasoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class DocumentoMedicoService {
    private final AuditoriaService auditoria;
    private final AcessoEstudanteService acesso;
    private final DocumentoMedicoRepository documentos;
    private final SituacaoEstudoCasoRepository estudos;
    public DocumentoMedicoService(DocumentoMedicoRepository documentos, SituacaoEstudoCasoRepository estudos,
            AcessoEstudanteService acesso, AuditoriaService auditoria) {
        this.auditoria = auditoria;
        this.acesso = acesso;
        this.documentos = documentos; this.estudos = estudos;
    }
    @Transactional(readOnly = true)
    public List<DocumentoResumo> listar(Integer id) {
        acesso.exigirVinculo(estudos.buscar(id, false).orElseThrow(EstudoCasoNaoEncontradoException::new).matriculaEstudante());
        return documentos.listar(id);
    }
    @Transactional
    public List<DocumentoResumo> enviar(Integer id, List<ArquivoMedico> arquivos) {
        if (arquivos.isEmpty() || arquivos.size() > 10) throw new DocumentoInvalidoException("Selecione de 1 a 10 arquivos.");
        var estudo = estudos.buscar(id, true).orElseThrow(EstudoCasoNaoEncontradoException::new);
        acesso.exigirVinculo(estudo.matriculaEstudante());
        if (estudo.arquivado() || estudo.trancado() || estudo.dataFechamento() != null) {
            throw new EstudoCasoBloqueadoException("Estudo arquivado, trancado ou finalizado não aceita novos documentos.");
        }
        for (var arquivo : arquivos) {
            var documento = documentos.salvar(id, arquivo);
            auditoria.registrar(Entidade.DOCUMENTO_MEDICO, documento, Acao.CRIAR);
        }
        return documentos.listar(id);
    }
    @Transactional
    public void remover(Integer id, Integer documento) {
        var estudo = estudos.buscar(id, true).orElseThrow(EstudoCasoNaoEncontradoException::new);
        acesso.exigirVinculo(estudo.matriculaEstudante());
        if (estudo.arquivado() || estudo.trancado() || estudo.dataFechamento() != null) {
            throw new EstudoCasoBloqueadoException("Estudo arquivado, trancado ou finalizado não aceita remoção de documentos.");
        }
        if (documentos.remover(id, documento) == 0) {
            throw new DocumentoNaoEncontradoException();
        }
        auditoria.registrar(Entidade.DOCUMENTO_MEDICO, documento, Acao.EXCLUIR);
    }

    @Transactional(readOnly = true)
    public DocumentoConteudo obter(Integer id, Integer documento) {
        acesso.exigirVinculo(estudos.buscar(id, false).orElseThrow(EstudoCasoNaoEncontradoException::new).matriculaEstudante());
        return documentos.buscar(id, documento).orElseThrow(DocumentoNaoEncontradoException::new);
    }
}
