package br.edu.ifpb.clai.backend.exception;

import com.fasterxml.jackson.annotation.JsonInclude;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.multipart.support.MissingServletRequestPartException;

import java.io.IOException;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.stream.Collectors;

@RestControllerAdvice
public class ApiExceptionHandler {
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record ErroDTO(String erro, Map<String, String> campos) {}

    @ExceptionHandler({
        CursoInvalidoException.class,
        DocumentoInvalidoException.class,
        AtualizacaoEstudoCasoInvalidaException.class,
        ProfissionalNaoEncontradoException.class,
        IllegalArgumentException.class,
        MethodArgumentTypeMismatchException.class,
        HttpMessageNotReadableException.class
    })
    public ResponseEntity<?> badRequestRuntimeExHandler(RuntimeException e) {
        return ResponseEntity.badRequest().body(
            new ErroDTO(
                switch (e) {
                    case HttpMessageNotReadableException ignored -> "Dados da requisição inválidos.";
                    case MethodArgumentTypeMismatchException ignored -> "Parâmetro informado com formato inválido.";
                    default -> e.getMessage();
                },
                switch (e) {
                    case AtualizacaoEstudoCasoInvalidaException aiex -> aiex.getCampos();
                    case ProfissionalNaoEncontradoException pex -> Map.of("idProfissionalResponsavel", pex.getMessage());
                    default -> null;
                }
            )
        );
    }

    @ExceptionHandler({
        MissingServletRequestParameterException.class,
        MissingServletRequestPartException.class,
        IOException.class,
        MethodArgumentNotValidException.class
    })
    public ResponseEntity<?> badRequestExHandler(Exception e) {
        return ResponseEntity.badRequest().body(
            new ErroDTO(
                switch (e) {
                    case MissingServletRequestParameterException ignored -> "Selecione os arquivos para enviar.";
                    case MissingServletRequestPartException ignored -> "Selecione os arquivos para enviar.";
                    case IOException ignored -> "Não foi possível ler os arquivos enviados.";
                    case MethodArgumentNotValidException ignored -> "Revise os campos informados.";
                    default -> e.getMessage();
                },
                switch (e) {
                    case MethodArgumentNotValidException maex
                        -> maex.getBindingResult()
                            .getFieldErrors()
                            .stream()
                            .collect(Collectors.toMap(
                                fderr -> "origemOutroInformada".equals(fderr.getField()) ? "origemEncaminhamentoOutro" : fderr.getField(),
                                fderr -> fderr.getDefaultMessage(),
                                (existente, substituto) -> existente,
                                LinkedHashMap::new
                            ));
                    default -> null;
                }
            )
        );
    }

    @ExceptionHandler({
        EstudanteNaoEncontradoException.class,
        EstudoCasoNaoEncontradoException.class,
        DocumentoNaoEncontradoException.class
    })
    public ResponseEntity<?> notFoundHandler(RuntimeException e) {
        return ResponseEntity.status(404).body(new ErroDTO(e.getMessage(), null));
    }

    @ExceptionHandler({
        EstudoCasoBloqueadoException.class,
        MatriculaDuplicadaException.class,
        DataIntegrityViolationException.class
    })
    public ResponseEntity<?> conflictHandler(RuntimeException e) {
        return ResponseEntity.status(409).body(
            new ErroDTO(
                switch (e) {
                    case DataIntegrityViolationException ignored -> "A operação conflitou com os dados existentes. Confira as informações antes de reenviar.";
                    default -> e.getMessage();
                },
                null
            )
        );
    }

    @ExceptionHandler({
        DocumentoEstruturaException.class,
        EstruturaSituacaoIndisponivelException.class
    })
    public ResponseEntity<?> unavailableHandler(RuntimeException e) {
        return ResponseEntity.status(503).body(new ErroDTO(e.getMessage(), null));
    }

    @ExceptionHandler({
        MaxUploadSizeExceededException.class
    })
    public ResponseEntity<?> contentTooLargeHandler(RuntimeException e) {
        return ResponseEntity.status(413).body(new ErroDTO("O envio excede o limite permitido. Cada arquivo aceita até 10 MB.", null));
    }

    @ExceptionHandler(org.springframework.security.authentication.BadCredentialsException.class)
    public ResponseEntity<?> unauthorizedHandler(RuntimeException e) {
        return ResponseEntity.status(401).body(new ErroDTO("Credenciais inválidas.", null));
    }
}
