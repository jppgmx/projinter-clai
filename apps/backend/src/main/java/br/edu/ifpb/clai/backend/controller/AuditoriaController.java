package br.edu.ifpb.clai.backend.controller;

import br.edu.ifpb.clai.backend.dto.ResumoAuditoria;
import br.edu.ifpb.clai.backend.entity.RegistroAuditoria.Acao;
import br.edu.ifpb.clai.backend.entity.RegistroAuditoria.Entidade;
import br.edu.ifpb.clai.backend.service.AuditoriaService;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.util.List;
import org.springframework.data.domain.PageRequest;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/auditoria")
public class AuditoriaController {
    private final AuditoriaService auditoria;

    public AuditoriaController(AuditoriaService auditoria) {
        this.auditoria = auditoria;
    }

    public record PaginaAuditoria(List<ResumoAuditoria> itens, int pagina, int tamanho,
                                  long totalRegistros, int totalPaginas) {}

    @GetMapping
    public PaginaAuditoria listar(@RequestParam(required = false) @Positive Long usuarioId,
                                  @RequestParam(required = false) Acao acao,
                                  @RequestParam(required = false) Entidade entidade,
                                  @RequestParam(required = false) @Size(max = 64) String entidadeId,
                                  @RequestParam(required = false) Instant inicio,
                                  @RequestParam(required = false) Instant fim,
                                  @RequestParam(defaultValue = "0") @Min(0) int pagina,
                                  @RequestParam(defaultValue = "20") @Min(1) @Max(100) int tamanho) {
        var resultado = auditoria.consultar(usuarioId, acao, entidade, entidadeId, inicio, fim,
                PageRequest.of(pagina, tamanho));
        return new PaginaAuditoria(resultado.getContent(), resultado.getNumber(), resultado.getSize(),
                resultado.getTotalElements(), resultado.getTotalPages());
    }
}
