package br.edu.ifpb.clai.backend.exception;

import jakarta.persistence.EntityExistsException;
import jakarta.persistence.OptimisticLockException;
import jakarta.persistence.PessimisticLockException;
import jakarta.validation.ConstraintViolationException;
import java.io.IOException;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.stream.Collectors;
import java.util.stream.Stream;
import org.springframework.dao.CannotAcquireLockException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.validation.FieldError;
import org.springframework.web.HttpMediaTypeNotSupportedException;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.HandlerMethodValidationException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.multipart.MultipartException;
import org.springframework.web.multipart.support.MissingServletRequestPartException;
import org.springframework.web.servlet.NoHandlerFoundException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

@RestControllerAdvice
public class ApiExceptionHandler {

    @ExceptionHandler({
        CursoInvalidoException.class,
        DocumentoInvalidoException.class,
        AtualizacaoEstudoCasoInvalidaException.class,
        ProfissionalNaoEncontradoException.class,
        IllegalArgumentException.class,
        MethodArgumentTypeMismatchException.class,
        HttpMessageNotReadableException.class
    })
    public ProblemDetail badRequestRuntimeExHandler(RuntimeException e) {
        String detalhe = switch (e) {
            case HttpMessageNotReadableException ignored -> "Dados da requisição inválidos.";
            case MethodArgumentTypeMismatchException ignored -> "Parâmetro informado com formato inválido.";
            default -> e.getMessage();
        };
        Map<String, String> campos = switch (e) {
            case AtualizacaoEstudoCasoInvalidaException aiex -> aiex.getCampos();
            case ProfissionalNaoEncontradoException pex -> Map.of("idProfissionalResponsavel", pex.getMessage());
            default -> null;
        };
        return criarProblemDetail(HttpStatus.BAD_REQUEST, "Dados inválidos", detalhe, campos);
    }

    @ExceptionHandler({
        MissingServletRequestParameterException.class,
        MissingServletRequestPartException.class,
        MultipartException.class,
        IOException.class,
        MethodArgumentNotValidException.class,
        HandlerMethodValidationException.class,
        ConstraintViolationException.class
    })
    public ProblemDetail badRequestExHandler(Exception e) {
        String detalhe = switch (e) {
            case MissingServletRequestParameterException ignored -> "Selecione os arquivos para enviar.";
            case MissingServletRequestPartException ignored -> "Selecione os arquivos para enviar.";
            case MultipartException ignored -> "Selecione os arquivos para enviar.";
            case IOException ignored -> "Não foi possível ler os arquivos enviados.";
            case MethodArgumentNotValidException ignored -> "Revise os campos informados.";
            case HandlerMethodValidationException ignored -> "Revise os campos informados.";
            case ConstraintViolationException ignored -> "Revise os campos informados.";
            default -> e.getMessage();
        };
        Map<String, String> campos = switch (e) {
            case MethodArgumentNotValidException maex -> mensagensPorCampo(maex.getBindingResult().getFieldErrors().stream());
            case HandlerMethodValidationException hmex -> mensagensPorCampo(hmex.getBeanResults().stream()
                    .flatMap(resultado -> resultado.getFieldErrors().stream()));
            case ConstraintViolationException cvex -> {
                Map<String, String> mapa = new LinkedHashMap<>();
                cvex.getConstraintViolations().forEach(v -> {
                    String caminho = v.getPropertyPath().toString();
                    int ponto = caminho.lastIndexOf('.');
                    String campo = ponto >= 0 ? caminho.substring(ponto + 1) : caminho;
                    if ("origemOutroInformada".equals(campo)) campo = "origemEncaminhamentoOutro";
                    mapa.putIfAbsent(campo, v.getMessage());
                });
                yield mapa.isEmpty() ? null : mapa;
            }
            default -> null;
        };
        return criarProblemDetail(HttpStatus.BAD_REQUEST, "Dados inválidos", detalhe, campos);
    }

    private static Map<String, String> mensagensPorCampo(Stream<FieldError> erros) {
        return erros.collect(Collectors.toMap(
                erro -> "origemOutroInformada".equals(erro.getField()) ? "origemEncaminhamentoOutro" : erro.getField(),
                erro -> erro.getDefaultMessage() != null ? erro.getDefaultMessage() : "Valor inválido.",
                (existente, substituto) -> existente,
                LinkedHashMap::new
        ));
    }

    @ExceptionHandler({
        VinculoNaoEncontradoException.class,
        UsuarioNaoEncontradoException.class,
        EstudanteNaoEncontradoException.class,
        EstudoCasoNaoEncontradoException.class,
        DocumentoNaoEncontradoException.class,
        RaiNaoEncontradoException.class,
        PeaNaoEncontradoException.class,
        PeiNaoEncontradoException.class,
        PlanoAcaoClaiNaoEncontradoException.class,
        NoResourceFoundException.class,
        NoHandlerFoundException.class
    })
    public ProblemDetail notFoundHandler(Exception e) {
        String detalhe = (e instanceof NoResourceFoundException || e instanceof NoHandlerFoundException)
                ? "Recurso não encontrado."
                : e.getMessage();
        return criarProblemDetail(HttpStatus.NOT_FOUND, "Recurso não encontrado", detalhe, null);
    }

    @ExceptionHandler({
        EstudoCasoBloqueadoException.class,
        RaiBloqueadoException.class,
        PeaBloqueadoException.class,
        PeiAtivoException.class,
        MatriculaDuplicadaException.class,
        DataIntegrityViolationException.class,
        EntityExistsException.class,
        OptimisticLockException.class,
        PessimisticLockException.class,
        CannotAcquireLockException.class
    })
    public ProblemDetail conflictHandler(RuntimeException e) {
        String detalhe = switch (e) {
            case DataIntegrityViolationException ignored -> "A operação conflitou com os dados existentes. Confira as informações antes de reenviar.";
            case EntityExistsException ignored -> "A operação conflitou com os dados existentes. Confira as informações antes de reenviar.";
            case OptimisticLockException ignored -> "O registro foi atualizado por outra operação. Recarregue os dados e tente novamente.";
            case PessimisticLockException ignored -> "O registro está sendo atualizado por outra operação. Tente novamente.";
            case CannotAcquireLockException ignored -> "O registro está sendo atualizado por outra operação. Tente novamente.";
            default -> e.getMessage();
        };
        return criarProblemDetail(HttpStatus.CONFLICT, "Conflito de dados", detalhe, null);
    }

    @ExceptionHandler({
        DocumentoEstruturaException.class,
        EstruturaSituacaoIndisponivelException.class
    })
    public ProblemDetail unavailableHandler(RuntimeException e) {
        return criarProblemDetail(HttpStatus.SERVICE_UNAVAILABLE, "Serviço indisponível", e.getMessage(), null);
    }

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ProblemDetail contentTooLargeHandler(MaxUploadSizeExceededException e) {
        return criarProblemDetail(
                HttpStatus.CONTENT_TOO_LARGE,
                "Arquivo excede o limite permitido",
                "O envio excede o limite permitido. Cada arquivo aceita até 10 MB.",
                null
        );
    }

    @ExceptionHandler(BadCredentialsException.class)
    public ProblemDetail badCredentialsHandler(BadCredentialsException e) {
        return criarProblemDetail(HttpStatus.UNAUTHORIZED, "Não autenticado", "Credenciais inválidas.", null);
    }

    @ExceptionHandler(AuthenticationException.class)
    public ProblemDetail authenticationHandler(AuthenticationException e) {
        return criarProblemDetail(
                HttpStatus.UNAUTHORIZED,
                "Não autenticado",
                "Autenticação necessária ou token inválido.",
                null
        );
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ProblemDetail accessDeniedHandler(AccessDeniedException e) {
        return criarProblemDetail(HttpStatus.FORBIDDEN, "Acesso negado", "Acesso negado.", null);
    }

    @ExceptionHandler(HttpRequestMethodNotSupportedException.class)
    public ProblemDetail methodNotAllowedHandler(HttpRequestMethodNotSupportedException e) {
        return criarProblemDetail(
                HttpStatus.METHOD_NOT_ALLOWED,
                "Método não permitido",
                "Método HTTP não suportado para este endpoint.",
                null
        );
    }

    @ExceptionHandler(HttpMediaTypeNotSupportedException.class)
    public ProblemDetail unsupportedMediaTypeHandler(HttpMediaTypeNotSupportedException e) {
        return criarProblemDetail(
                HttpStatus.UNSUPPORTED_MEDIA_TYPE,
                "Formato não suportado",
                "Formato de conteúdo não suportado.",
                null
        );
    }

    @ExceptionHandler(Exception.class)
    public ProblemDetail internalErrorHandler(Exception e) {
        return criarProblemDetail(
                HttpStatus.INTERNAL_SERVER_ERROR,
                "Erro interno",
                "Não foi possível processar a requisição no momento.",
                null
        );
    }

    public static ProblemDetail criarProblemDetail(
            HttpStatus status,
            String titulo,
            String detalhe,
            Map<String, String> campos) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(status, detalhe);
        problem.setTitle(titulo);
        if (campos != null && !campos.isEmpty()) {
            problem.setProperty("campos", campos);
        }
        return problem;
    }
}
