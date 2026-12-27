package br.edu.ifpb.clai.backend.exception;

public class PeiAtivoException extends RuntimeException {
    public PeiAtivoException() {
        super("O estudante já possui um PEI ativo.");
    }
}
