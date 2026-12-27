package br.edu.ifpb.clai.backend.controller;

import br.edu.ifpb.clai.backend.dto.CriacaoPei;
import br.edu.ifpb.clai.backend.dto.DadosPei;
import br.edu.ifpb.clai.backend.dto.PeiDetalhes;
import br.edu.ifpb.clai.backend.dto.ResumoPei;
import br.edu.ifpb.clai.backend.service.PeiService;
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
@RequestMapping("/api/peis")
public class PeiController {
    private final PeiService service;

    public PeiController(PeiService service) {
        this.service = service;
    }

    public record PaginaPeis(List<ResumoPei> itens, int pagina, int tamanho,
                             long totalRegistros, int totalPaginas) {}

    @PostMapping
    public ResponseEntity<PeiDetalhes> criar(@Valid @RequestBody CriacaoPei pedido) {
        var pei = service.criar(pedido);
        return ResponseEntity.created(URI.create("/api/peis/" + pei.idPei())).body(pei);
    }

    @GetMapping
    public PaginaPeis listar(@RequestParam(defaultValue = "") @Size(max = 150) String nome,
                             @RequestParam(defaultValue = "") @Size(max = 30) String matricula,
                             @RequestParam(required = false) Boolean ativo,
                             @RequestParam(defaultValue = "0") @Min(0) int pagina,
                             @RequestParam(defaultValue = "20") @Min(1) @Max(100) int tamanho) {
        var resultado = service.listar(nome, matricula, ativo, PageRequest.of(pagina, tamanho));
        return new PaginaPeis(resultado.getContent(), resultado.getNumber(), resultado.getSize(),
                resultado.getTotalElements(), resultado.getTotalPages());
    }

    @GetMapping("/{id}")
    public PeiDetalhes consultar(@PathVariable UUID id) {
        return service.consultar(id);
    }

    @PutMapping("/{id}")
    public PeiDetalhes editar(@PathVariable UUID id, @Valid @RequestBody DadosPei dados) {
        return service.editar(id, dados);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void desativar(@PathVariable UUID id) {
        service.desativar(id);
    }

    @PatchMapping("/{id}/ativar")
    public PeiDetalhes ativar(@PathVariable UUID id) {
        return service.ativar(id);
    }
}
