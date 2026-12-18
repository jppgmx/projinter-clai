package br.edu.ifpb.clai.backend.controller;

import br.edu.ifpb.clai.backend.dto.DetalhesEstudante;
import br.edu.ifpb.clai.backend.dto.ResumoEstudante;
import br.edu.ifpb.clai.backend.service.ConsultaEstudanteService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import java.util.List;

@RestController
@RequestMapping("/api/estudantes")
public class ConsultaEstudanteController {
    private final ConsultaEstudanteService service;

    public ConsultaEstudanteController(ConsultaEstudanteService service) {
        this.service = service;
    }

    public record PaginaEstudantes(List<ResumoEstudante> itens, int pagina, int tamanho,
                                   long totalRegistros, int totalPaginas) {}

    @GetMapping
    public Object consultar(@RequestParam(required = false) String busca,
                            @RequestParam(required = false) String turma,
                            @RequestParam(required = false) @Positive Integer idCurso,
                            @RequestParam(required = false) @PositiveOrZero Integer pagina,
                            @RequestParam(required = false) @Positive @Max(100) Integer tamanho) {
        // O painel e a abertura de estudos ainda consomem a lista sem paginação.
        Pageable paginacao = pagina == null && tamanho == null
                ? Pageable.unpaged()
                : PageRequest.of(pagina == null ? 0 : pagina, tamanho == null ? 20 : tamanho);
        var resultado = service.consultar(busca, turma, idCurso, paginacao);
        if (paginacao.isUnpaged()) return resultado.getContent();
        return new PaginaEstudantes(resultado.getContent(), resultado.getNumber(), resultado.getSize(),
                resultado.getTotalElements(), resultado.getTotalPages());
    }

    @GetMapping("/{matricula}")
    public DetalhesEstudante detalhar(@PathVariable String matricula) {
        return service.detalhar(matricula);
    }
}
