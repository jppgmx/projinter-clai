package br.edu.ifpb.clai.backend.exception;

public class ConflitoContaFuncionarioException extends RuntimeException {
    public ConflitoContaFuncionarioException(String mensagem) {
        super(mensagem);
    }
}
