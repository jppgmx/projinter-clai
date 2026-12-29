package br.edu.ifpb.clai.backend.exception;

public class PeaNaoEncontradoException extends RuntimeException {
    public PeaNaoEncontradoException() {
        super("PEA não encontrado.");
    }
}
