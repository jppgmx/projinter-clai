package br.edu.ifpb.clai.backend.controller;

import br.edu.ifpb.clai.backend.dto.IdentidadeAutenticada;
import br.edu.ifpb.clai.backend.servico.FuncionarioSessaoService;
import br.edu.ifpb.clai.backend.servico.LoginFuncionarioService;
import br.edu.ifpb.clai.backend.servico.LoginFuncionarioService.Token;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.Map;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class LoginFuncionarioController {
    private final LoginFuncionarioService service;
    private final FuncionarioSessaoService sessoes;

    public LoginFuncionarioController(LoginFuncionarioService service, FuncionarioSessaoService sessoes) {
        this.service = service;
        this.sessoes = sessoes;
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(@AuthenticationPrincipal Jwt jwt) {
        sessoes.encerrar(jwt.getId(), jwt.getClaimAsString("matricula"));
        SecurityContextHolder.clearContext();
        return ResponseEntity.noContent().cacheControl(CacheControl.noStore()).build();
    }

    @PostMapping("/login")
    public ResponseEntity<Token> login(@RequestBody @Valid Login dados) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(service.autenticar(dados.matricula(), dados.senha()));
    }

    @GetMapping("/me")
    public ResponseEntity<IdentidadeAutenticada> identidade(@AuthenticationPrincipal Jwt jwt) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(new IdentidadeAutenticada(
                Long.parseLong(jwt.getSubject()), jwt.getClaimAsString("matricula"),
                jwt.getClaimAsStringList("papeisSetoriais"), jwt.getClaimAsString("role")));
    }

    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<Map<String, String>> credenciaisInvalidas() {
        return ResponseEntity.status(401).body(Map.of("erro", "Credenciais inválidas."));
    }

    @ExceptionHandler({MethodArgumentNotValidException.class, HttpMessageNotReadableException.class})
    public ResponseEntity<Map<String, String>> loginInvalido() {
        return ResponseEntity.badRequest().body(Map.of("erro", "Informe matrícula e senha válidas."));
    }

    public record Login(@NotBlank @Size(max = 30) String matricula, @NotBlank String senha) {}
}
