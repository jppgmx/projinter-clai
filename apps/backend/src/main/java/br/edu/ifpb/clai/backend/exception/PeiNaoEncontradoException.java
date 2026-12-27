package br.edu.ifpb.clai.backend.exception;

public class PeiNaoEncontradoException extends RuntimeException {
    public PeiNaoEncontradoException() {
        super("PEI não encontrado.");
    }
}
