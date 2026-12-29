package br.edu.ifpb.clai.backend.exception;

public class PeaBloqueadoException extends RuntimeException {
    public PeaBloqueadoException(String mensagem) {
        super(mensagem);
    }
}
