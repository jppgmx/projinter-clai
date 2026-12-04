package br.edu.ifpb.clai.backend.service;

import br.edu.ifpb.clai.backend.exception.SessaoFuncionarioNaoEncontradaException;
import java.util.Base64;
import java.util.regex.Pattern;
import javax.crypto.SecretKey;
import org.springframework.security.crypto.encrypt.Encryptors;
import org.springframework.security.crypto.encrypt.TextEncryptor;
import org.springframework.stereotype.Component;

@Component
public class IdentificadorSessaoAdmin {
    private static final String SAL_DOMINIO = "636c61692d73657373616f2d61646d696e";
    private static final Pattern FORMATO = Pattern.compile("(?:[0-9a-f]{2}){33,176}");

    private final TextEncryptor cifrador;

    public IdentificadorSessaoAdmin(SecretKey jwtSecret) {
        cifrador = Encryptors.delux(Base64.getEncoder().encodeToString(jwtSecret.getEncoded()), SAL_DOMINIO);
    }

    public String criar(String jti) {
        return cifrador.encrypt(jti);
    }

    public String recuperar(String id) {
        if (!FORMATO.matcher(id).matches()) {
            throw new SessaoFuncionarioNaoEncontradaException();
        }
        try {
            return cifrador.decrypt(id);
        } catch (IllegalArgumentException | IllegalStateException ex) {
            throw new SessaoFuncionarioNaoEncontradaException();
        }
    }
}
