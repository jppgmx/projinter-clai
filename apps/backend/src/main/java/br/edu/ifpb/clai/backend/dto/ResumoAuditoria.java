package br.edu.ifpb.clai.backend.dto;

import br.edu.ifpb.clai.backend.entity.RegistroAuditoria.Acao;
import br.edu.ifpb.clai.backend.entity.RegistroAuditoria.Entidade;
import java.time.Instant;

public record ResumoAuditoria(long id, Long usuarioId, String responsavel, Acao acao, Entidade entidade,
                              String entidadeId, Instant registradoEm) {}
