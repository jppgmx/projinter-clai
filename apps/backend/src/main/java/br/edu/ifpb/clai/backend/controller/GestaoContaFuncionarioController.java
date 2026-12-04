package br.edu.ifpb.clai.backend.controller;

import br.edu.ifpb.clai.backend.dto.GestaoContaFuncionario.Conta;
import br.edu.ifpb.clai.backend.dto.GestaoContaFuncionario.Criacao;
import br.edu.ifpb.clai.backend.dto.GestaoContaFuncionario.Edicao;
import br.edu.ifpb.clai.backend.dto.GestaoContaFuncionario.Filtros;
import br.edu.ifpb.clai.backend.dto.GestaoContaFuncionario.Pagina;
import br.edu.ifpb.clai.backend.dto.GestaoContaFuncionario.RedefinicaoSenha;
import br.edu.ifpb.clai.backend.dto.GestaoContaFuncionario.Sessao;
import br.edu.ifpb.clai.backend.service.GestaoContaFuncionarioService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/contas")
public class GestaoContaFuncionarioController {
    private final GestaoContaFuncionarioService service;

    public GestaoContaFuncionarioController(GestaoContaFuncionarioService service) {
        this.service = service;
    }

    @GetMapping
    public Pagina listar(@Valid @ModelAttribute Filtros filtros) {
        return service.listar(filtros);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Conta criar(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody Criacao dados) {
        return service.criar(Long.parseLong(jwt.getSubject()), dados);
    }

    @PutMapping("/{id}")
    public Conta editar(@AuthenticationPrincipal Jwt jwt, @PathVariable long id, @Valid @RequestBody Edicao dados) {
        return service.editar(Long.parseLong(jwt.getSubject()), id, dados);
    }

    @PatchMapping("/{id}/desativar")
    public Conta desativar(@AuthenticationPrincipal Jwt jwt, @PathVariable long id) {
        return service.definirAtiva(Long.parseLong(jwt.getSubject()), id, false);
    }

    @PatchMapping("/{id}/ativar")
    public Conta ativar(@AuthenticationPrincipal Jwt jwt, @PathVariable long id) {
        return service.definirAtiva(Long.parseLong(jwt.getSubject()), id, true);
    }

    @GetMapping("/{id}/sessoes")
    public List<Sessao> listarSessoes(@PathVariable long id) {
        return service.listarSessoes(id);
    }

    @DeleteMapping("/{id}/sessoes")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void encerrarSessoes(@AuthenticationPrincipal Jwt jwt, @PathVariable long id) {
        service.encerrarSessoes(Long.parseLong(jwt.getSubject()), id);
    }

    @DeleteMapping("/{id}/sessoes/{sessaoId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void encerrarSessao(
            @AuthenticationPrincipal Jwt jwt, @PathVariable long id, @PathVariable String sessaoId) {
        service.encerrarSessao(Long.parseLong(jwt.getSubject()), id, sessaoId);
    }

    @PutMapping("/{id}/senha")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void redefinirSenha(
            @AuthenticationPrincipal Jwt jwt, @PathVariable long id, @Valid @RequestBody RedefinicaoSenha dados) {
        service.redefinirSenha(Long.parseLong(jwt.getSubject()), id, dados.novaSenha());
    }
}
