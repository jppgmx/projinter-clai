package br.edu.ifpb.clai.backend.exception;

public class PlanoAcaoClaiNaoEncontradoException extends RuntimeException {
    public PlanoAcaoClaiNaoEncontradoException() {
        super("Plano de ação não encontrado.");
    }
}
