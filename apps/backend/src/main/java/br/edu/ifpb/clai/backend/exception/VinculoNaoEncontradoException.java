package br.edu.ifpb.clai.backend.exception;

public class VinculoNaoEncontradoException extends RuntimeException {
    public VinculoNaoEncontradoException() {
        super("Vínculo não encontrado.");
    }
}
