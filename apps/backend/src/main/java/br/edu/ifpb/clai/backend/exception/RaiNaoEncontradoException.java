package br.edu.ifpb.clai.backend.exception;

public class RaiNaoEncontradoException extends RuntimeException {
    public RaiNaoEncontradoException() {
        super("RAI não encontrado.");
    }
}
