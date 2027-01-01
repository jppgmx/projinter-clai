package br.edu.ifpb.clai.backend.controller;

import br.edu.ifpb.clai.backend.dto.DadosUsuario;
import br.edu.ifpb.clai.backend.dto.UsuarioResumo;
import br.edu.ifpb.clai.backend.service.UsuarioService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.net.URI;
import java.util.List;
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
@RequestMapping("/api")
public class UsuarioController {
    private final UsuarioService usuarios;

    public UsuarioController(UsuarioService usuarios) {
        this.usuarios = usuarios;
    }

    public record Status(@NotNull Boolean acessoAtivo) {}

    @GetMapping("/usuarios")
    public List<UsuarioResumo> listar(@RequestParam(defaultValue = "") @Size(max = 100) String busca,
                                      @RequestParam(defaultValue = "false") boolean apenasAtivos) {
        return usuarios.listar(busca, apenasAtivos);
    }

    @GetMapping("/usuarios/{id}")
    public UsuarioResumo consultar(@PathVariable long id) {
        return usuarios.consultar(id);
    }

    @PostMapping("/usuarios")
    public ResponseEntity<UsuarioResumo> criar(@Valid @RequestBody DadosUsuario dados) {
        var usuario = usuarios.criar(dados);
        return ResponseEntity.created(URI.create("/api/usuarios/" + usuario.id())).body(usuario);
    }

    @PutMapping("/usuarios/{id}")
    public UsuarioResumo editar(@PathVariable long id, @Valid @RequestBody DadosUsuario dados) {
        return usuarios.editar(id, dados);
    }

    @PatchMapping("/usuarios/{id}/status")
    public UsuarioResumo alterarStatus(@PathVariable long id, @Valid @RequestBody Status status) {
        return usuarios.alterarStatus(id, status.acessoAtivo());
    }

    @DeleteMapping("/usuarios/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@PathVariable long id) {
        usuarios.excluir(id);
    }

    @PatchMapping("/admin/usuarios/{id}/revogar-acesso")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void revogar(@PathVariable long id) {
        usuarios.alterarStatus(id, false);
    }
}
