package br.edu.ifpb.clai.backend.exception;

import java.util.Map;

public class ContaFuncionarioInvalidaException extends RuntimeException {
    private final Map<String, String> campos;

    public ContaFuncionarioInvalidaException(String campo, String mensagem) {
        super("Revise os campos informados.");
        this.campos = Map.of(campo, mensagem);
    }

    public Map<String, String> getCampos() {
        return campos;
    }
}
