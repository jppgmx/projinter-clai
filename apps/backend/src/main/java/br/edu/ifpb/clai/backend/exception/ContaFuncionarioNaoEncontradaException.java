package br.edu.ifpb.clai.backend.exception;

public class ContaFuncionarioNaoEncontradaException extends RuntimeException {
    public ContaFuncionarioNaoEncontradaException() {
        super("Conta de funcionário não encontrada.");
    }
}
