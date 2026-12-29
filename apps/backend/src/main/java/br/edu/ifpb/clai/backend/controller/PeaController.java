package br.edu.ifpb.clai.backend.controller;

import br.edu.ifpb.clai.backend.dto.CriacaoPea;
import br.edu.ifpb.clai.backend.dto.DadosPea;
import br.edu.ifpb.clai.backend.dto.PeaDetalhes;
import br.edu.ifpb.clai.backend.dto.ResumoPea;
import br.edu.ifpb.clai.backend.service.PeaService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;
import java.net.URI;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/peas")
public class PeaController {
    private final PeaService service;

    public PeaController(PeaService service) {
        this.service = service;
    }

    public record PaginaPeas(List<ResumoPea> itens, int pagina, int tamanho,
                             long totalRegistros, int totalPaginas) {}

    @PostMapping
    public ResponseEntity<PeaDetalhes> criar(@Valid @RequestBody CriacaoPea pedido) {
        var pea = service.criar(pedido);
        return ResponseEntity.created(URI.create("/api/peas/" + pea.idPea())).body(pea);
    }

    @GetMapping
    public PaginaPeas listar(@RequestParam(defaultValue = "") @Size(max = 150) String nome,
                             @RequestParam(defaultValue = "") @Size(max = 30) String matricula,
                             @RequestParam(required = false) UUID idPei,
                             @RequestParam(defaultValue = "") @Size(max = 200) String componenteCurricular,
                             @RequestParam(required = false) Boolean ativo,
                             @RequestParam(defaultValue = "0") @Min(0) int pagina,
                             @RequestParam(defaultValue = "20") @Min(1) @Max(100) int tamanho) {
        var resultado = service.listar(nome, matricula, idPei, ativo, componenteCurricular,
                PageRequest.of(pagina, tamanho));
        return new PaginaPeas(resultado.getContent(), resultado.getNumber(), resultado.getSize(),
                resultado.getTotalElements(), resultado.getTotalPages());
    }

    @GetMapping("/{id}")
    public PeaDetalhes consultar(@PathVariable UUID id) {
        return service.consultar(id);
    }

    @PutMapping("/{id}")
    public PeaDetalhes editar(@PathVariable UUID id, @Valid @RequestBody DadosPea dados) {
        return service.editar(id, dados);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void desativar(@PathVariable UUID id) {
        service.desativar(id);
    }

    @PatchMapping("/{id}/ativar")
    public PeaDetalhes ativar(@PathVariable UUID id) {
        return service.ativar(id);
    }
}
