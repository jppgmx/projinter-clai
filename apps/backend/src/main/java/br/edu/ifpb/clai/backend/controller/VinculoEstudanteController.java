package br.edu.ifpb.clai.backend.controller;

import br.edu.ifpb.clai.backend.dto.UsuarioResumo;
import br.edu.ifpb.clai.backend.dto.VinculoResumo;
import br.edu.ifpb.clai.backend.service.UsuarioService;
import br.edu.ifpb.clai.backend.service.VinculoEstudanteService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/vinculos")
public class VinculoEstudanteController {
    private final VinculoEstudanteService vinculos;
    private final UsuarioService usuarios;

    public VinculoEstudanteController(VinculoEstudanteService vinculos, UsuarioService usuarios) {
        this.vinculos = vinculos;
        this.usuarios = usuarios;
    }

    public record Criacao(@Positive long usuarioId, @NotBlank @Size(max = 30) String matriculaEstudante) {}
    public record Sincronizacao(@NotNull List<@NotBlank @Size(max = 30) String> matriculas) {}

    @GetMapping("/profissionais")
    public List<UsuarioResumo> profissionais(@RequestParam(defaultValue = "") @Size(max = 100) String busca,
                                            @RequestParam(defaultValue = "true") boolean apenasAtivos) {
        return usuarios.listar(busca, apenasAtivos);
    }

    @GetMapping
    public List<VinculoResumo> listar(@RequestParam(required = false) Long usuarioId,
                                     @RequestParam(required = false) String matriculaEstudante) {
        return vinculos.listar(usuarioId, matriculaEstudante);
    }

    @GetMapping("/profissionais/{id}")
    public List<VinculoResumo> porProfissional(@PathVariable long id) {
        return vinculos.listar(id, null);
    }

    @GetMapping("/estudantes/{matricula}")
    public List<VinculoResumo> porEstudante(@PathVariable String matricula) {
        return vinculos.listar(null, matricula);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public VinculoResumo criar(@RequestBody @Valid Criacao pedido) {
        return vinculos.criar(pedido.usuarioId(), pedido.matriculaEstudante().strip());
    }

    @PutMapping("/profissionais/{id}/estudantes")
    public List<VinculoResumo> sincronizar(@PathVariable long id, @RequestBody @Valid Sincronizacao pedido) {
        return vinculos.sincronizar(id, pedido.matriculas());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void remover(@PathVariable long id) {
        vinculos.remover(id);
    }
}
