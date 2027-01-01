package br.edu.ifpb.clai.backend;

import br.edu.ifpb.clai.backend.dto.DadosPlanoAcaoClai;
import br.edu.ifpb.clai.backend.entity.Estudante;
import br.edu.ifpb.clai.backend.entity.EstudoCaso;
import br.edu.ifpb.clai.backend.entity.PlanoAcaoClai;
import br.edu.ifpb.clai.backend.exception.EstudoCasoNaoEncontradoException;
import br.edu.ifpb.clai.backend.exception.PlanoAcaoClaiNaoEncontradoException;
import br.edu.ifpb.clai.backend.repository.EstudoCasoRepository;
import br.edu.ifpb.clai.backend.repository.PlanoAcaoClaiRepository;
import br.edu.ifpb.clai.backend.service.PlanoAcaoClaiService;
import br.edu.ifpb.clai.backend.service.AcessoEstudanteService;
import br.edu.ifpb.clai.backend.service.AuditoriaService;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.Sort;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

class PlanoAcaoClaiServiceTests {
    private final PlanoAcaoClaiRepository planos = mock(PlanoAcaoClaiRepository.class);
    private final EstudoCasoRepository estudos = mock(EstudoCasoRepository.class);
    private final AcessoEstudanteService acesso = mock(AcessoEstudanteService.class);
    private final PlanoAcaoClaiService service = new PlanoAcaoClaiService(planos, estudos, acesso, mock(AuditoriaService.class));

    @Test
    void criaPlanoParaOEstudanteDoEstudo() {
        var estudo = estudoComEstudante();
        when(estudos.buscarPorId(7)).thenReturn(Optional.of(estudo));
        when(planos.save(any(PlanoAcaoClai.class))).thenAnswer(invocacao -> invocacao.getArgument(0));

        var resultado = service.criar(7, dados("2026.1", null));

        assertThat(resultado.matriculaEstudante()).isEqualTo("00123");
        assertThat(resultado.idEstudoCaso()).isEqualTo(7);
        assertThat(resultado.periodoLetivo()).isEqualTo("2026.1");
        assertThat(resultado.dataEmissao()).isNotNull();
    }

    @Test
    void rejeitaCriacaoParaEstudoInexistenteSemSalvar() {
        when(estudos.buscarPorId(7)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.criar(7, dados("2026.1", null)))
                .isInstanceOf(EstudoCasoNaoEncontradoException.class);
        verifyNoInteractions(planos);
    }

    @Test
    void editaCamposELimpaAssinaturaPreservandoVinculosEData() {
        var plano = planoExistente();
        var dataEmissao = plano.getDataEmissao();
        when(planos.findByIdPlanoAcao(12)).thenReturn(Optional.of(plano));

        var resultado = service.editar(12, dados("2026.2", null));

        assertThat(resultado.periodoLetivo()).isEqualTo("2026.2");
        assertThat(resultado.assinaturaCoordenadorClai()).isNull();
        assertThat(resultado.matriculaEstudante()).isEqualTo("00123");
        assertThat(resultado.idEstudoCaso()).isEqualTo(7);
        assertThat(resultado.dataEmissao()).isEqualTo(dataEmissao);
    }

    @Test
    void excluiPlanoEncontradoERejeitaPlanoInexistente() {
        var plano = planoExistente();
        when(planos.findByIdPlanoAcao(12)).thenReturn(Optional.of(plano));
        when(planos.findByIdPlanoAcao(13)).thenReturn(Optional.empty());

        service.deletar(12);

        verify(planos).delete(plano);
        assertThatThrownBy(() -> service.deletar(13))
                .isInstanceOf(PlanoAcaoClaiNaoEncontradoException.class);
        assertThatThrownBy(() -> service.editar(13, dados("2026.2", null)))
                .isInstanceOf(PlanoAcaoClaiNaoEncontradoException.class);
    }

    @Test
    void solicitaOrdemDecrescenteDeIdEDevolveListaVaziaQuandoNaoHaRegistros() {
        var planoSalvo = planoExistente();
        var ordem = Sort.by(Sort.Direction.DESC, "idPlanoAcao");
        when(acesso.filtroUsuario()).thenReturn(null);
        when(planos.findAll(ordem)).thenReturn(List.of(planoSalvo)).thenReturn(List.of());

        assertThat(service.listar()).singleElement().satisfies(plano ->
                assertThat(plano.matriculaEstudante()).isEqualTo("00123"));
        assertThat(service.listar()).isEmpty();
    }

    private static EstudoCaso estudoComEstudante() {
        var estudante = mock(Estudante.class);
        when(estudante.getMatricula()).thenReturn("00123");
        var estudo = mock(EstudoCaso.class);
        when(estudo.getIdEstudoCaso()).thenReturn(7);
        when(estudo.getEstudante()).thenReturn(estudante);
        return estudo;
    }

    private static PlanoAcaoClai planoExistente() {
        var estudo = estudoComEstudante();
        return new PlanoAcaoClai(estudo.getEstudante(), estudo, "2026.1", "Não", "Não", "Não", "Não",
                "Material acessível", "Avanço registrado", "Apoio pedagógico", "Adaptar atividades", "Coordenação");
    }

    private static DadosPlanoAcaoClai dados(String periodo, String assinatura) {
        return new DadosPlanoAcaoClai(periodo, "Não", "Não", "Não", "Não",
                "Material acessível", "Avanço registrado", "Apoio pedagógico", "Adaptar atividades", assinatura);
    }
}
