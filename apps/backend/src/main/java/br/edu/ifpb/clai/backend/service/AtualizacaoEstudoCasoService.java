package br.edu.ifpb.clai.backend.service;

import br.edu.ifpb.clai.backend.entity.RegistroAuditoria.Acao;
import br.edu.ifpb.clai.backend.entity.RegistroAuditoria.Entidade;

import br.edu.ifpb.clai.backend.dto.AberturaEstudoCaso;
import br.edu.ifpb.clai.backend.dto.AtualizacaoEstudoCaso;
import br.edu.ifpb.clai.backend.dto.EstudoCasoEdicao;
import br.edu.ifpb.clai.backend.dto.ResumoEstudoCaso;
import java.util.List;
import br.edu.ifpb.clai.backend.model.CampoEstudoCaso;
import br.edu.ifpb.clai.backend.exception.AtualizacaoEstudoCasoInvalidaException;
import br.edu.ifpb.clai.backend.exception.EstudoCasoBloqueadoException;
import br.edu.ifpb.clai.backend.exception.EstudoCasoNaoEncontradoException;
import br.edu.ifpb.clai.backend.repository.AtualizacaoEstudoCasoRepository;
import br.edu.ifpb.clai.backend.repository.ProfissionalRepository;
import jakarta.validation.Validator;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Set;

@Service
public class AtualizacaoEstudoCasoService {
    private final AuditoriaService auditoria;
    private final AcessoEstudanteService acesso;
    private static final Set<String> PROFISSIONAIS = Set.of(
            "idProfissionalResponsavel", "idPsicopedagogoAssinatura", "idCoordenadorClaiAssinatura");
    private final AtualizacaoEstudoCasoRepository estudos;
    private final ProfissionalRepository profissionais;
    private final Validator validator;

    public AtualizacaoEstudoCasoService(AtualizacaoEstudoCasoRepository estudos,
            ProfissionalRepository profissionais, Validator validator,
            AcessoEstudanteService acesso, AuditoriaService auditoria) {
        this.auditoria = auditoria;
        this.acesso = acesso;
        this.estudos = estudos;
        this.profissionais = profissionais;
        this.validator = validator;
    }

    @Transactional(readOnly = true)
    public List<ResumoEstudoCaso> listar(String matricula) {
        var lista = estudos.listar(normalizar(matricula), acesso.filtroUsuario());
        if (!acesso.acessoFuncional()) return lista;
        return lista.stream().map(e -> new ResumoEstudoCaso(e.idEstudoCaso(), e.matriculaEstudante(),
                e.nomeEstudante(), e.periodoLetivo(), e.status(), false)).toList();
    }

    @Transactional(readOnly = true)
    public EstudoCasoEdicao consultar(Integer id) {
        var estudo = encontrar(id, false);
        return acesso.acessoFuncional() ? estudo.funcional() : estudo;
    }

    @Transactional
    public EstudoCasoEdicao atualizar(Integer id, AtualizacaoEstudoCaso dados) {
        var atual = encontrar(id, true);
        if (!atual.editavel()) throw new EstudoCasoBloqueadoException(atual.motivoBloqueio());
        Map<String, String> erros = new LinkedHashMap<>();
        if (dados.campos().isEmpty() && dados.profissionais().isEmpty()) {
            erros.put("atualizacao", "Informe ao menos um campo para atualizar.");
        }
        var campos = new LinkedHashMap<>(atual.campos());
        dados.campos().forEach((chave, valor) -> {
            var campo = CampoEstudoCaso.porChave(chave);
            if (campo.isEmpty()) {
                erros.put(chave, "Campo não editável nesta tarefa.");
                return;
            }
            String normalizado = normalizar(valor);
            if (normalizado != null && campo.get().limite() > 0 && normalizado.length() > campo.get().limite()) {
                erros.put(chave, "Use no máximo " + campo.get().limite() + " caracteres.");
            }
            campos.put(chave, normalizado);
        });
        var referencias = new LinkedHashMap<>(atual.profissionais());
        dados.profissionais().forEach((chave, valor) -> {
            if (!PROFISSIONAIS.contains(chave)) erros.put(chave, "Referência não editável nesta tarefa.");
            else referencias.put(chave, valor);
        });
        if (!erros.isEmpty()) throw new AtualizacaoEstudoCasoInvalidaException(erros);

        // Reutiliza as regras já entregues para os campos obrigatórios do mesmo schema.
        var obrigatorios = new AberturaEstudoCaso(atual.matriculaEstudante(),
                referencias.get("idProfissionalResponsavel"), campos.get("periodoLetivo"),
                campos.get("datasAtendimentoAnamnese"), campos.get("origemEncaminhamento"),
                campos.get("origemEncaminhamentoOutro"), campos.get("motivoPrincipal"),
                campos.get("demandaEstudante"), campos.get("demandaFamiliaResponsavel"),
                campos.get("demandaEquipeEscolar"), campos.get("deficienciaNecessidadeInformada"),
                campos.get("docsComprobatoriosFlagQuais"), campos.get("condicaoAssociadaFlagQuais"),
                campos.get("medicacaoContinuaFlagQuais"));
        validator.validate(obrigatorios).forEach(erro -> {
            String campo = erro.getPropertyPath().toString();
            if ("origemOutroInformada".equals(campo)) campo = "origemEncaminhamentoOutro";
            erros.putIfAbsent(campo, erro.getMessage());
        });
        referencias.forEach((chave, valor) -> {
            if (valor != null && (valor <= 0 || profissionais.findById(valor).isEmpty())) {
                erros.putIfAbsent(chave, "Selecione um profissional existente e válido.");
            }
        });
        if (!erros.isEmpty()) throw new AtualizacaoEstudoCasoInvalidaException(erros);
        campos.put("origemEncaminhamentoOutro", obrigatorios.origemEncaminhamentoOutro());

        if (estudos.atualizar(id, campos, referencias) != 1) {
            throw new EstudoCasoBloqueadoException("O estudo não pode mais ser editado. Recarregue os dados.");
        }
        auditoria.registrar(Entidade.ESTUDO_CASO, id, Acao.EDITAR);
        return encontrar(id, false);
    }

    private EstudoCasoEdicao encontrar(Integer id, boolean bloquear) {
        var estudo = estudos.buscar(id, bloquear).orElseThrow(EstudoCasoNaoEncontradoException::new);
        acesso.exigirVinculo(estudo.matriculaEstudante());
        return estudo;
    }

    private static String normalizar(String valor) {
        return valor == null || valor.isBlank() ? null : valor.strip();
    }
}
