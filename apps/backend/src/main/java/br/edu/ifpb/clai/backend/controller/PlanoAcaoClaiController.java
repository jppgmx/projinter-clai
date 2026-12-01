package br.edu.ifpb.clai.backend.controller;

import br.edu.ifpb.clai.backend.dto.CriacaoPlanoAcaoClai;
import br.edu.ifpb.clai.backend.dto.DadosPlanoAcaoClai;
import br.edu.ifpb.clai.backend.dto.PlanoAcaoClaiDetalhes;
import br.edu.ifpb.clai.backend.service.PlanoAcaoClaiService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Positive;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/planos-acao")
public class PlanoAcaoClaiController {
    private final PlanoAcaoClaiService service;

    public PlanoAcaoClaiController(PlanoAcaoClaiService service) {
        this.service = service;
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public PlanoAcaoClaiDetalhes criar(@Valid @RequestBody CriacaoPlanoAcaoClai requisicao) {
        return service.criar(requisicao.idEstudoCaso(), requisicao.dados());
    }

    @GetMapping
    public List<PlanoAcaoClaiDetalhes> listar() {
        return service.listar();
    }

    @PutMapping(path = "/{idPlanoAcao}", consumes = MediaType.APPLICATION_JSON_VALUE)
    public PlanoAcaoClaiDetalhes editar(@PathVariable("idPlanoAcao") @Positive int idPlanoAcao,
            @Valid @RequestBody DadosPlanoAcaoClai dados) {
        return service.editar(idPlanoAcao, dados);
    }

    @DeleteMapping("/{idPlanoAcao}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deletar(@PathVariable("idPlanoAcao") @Positive int idPlanoAcao) {
        service.deletar(idPlanoAcao);
    }
}
