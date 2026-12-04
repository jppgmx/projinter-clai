package br.edu.ifpb.clai.backend.exception;

public class SessaoFuncionarioNaoEncontradaException extends RuntimeException {
    public SessaoFuncionarioNaoEncontradaException() {
        super("Sessão de funcionário não encontrada.");
    }
}
