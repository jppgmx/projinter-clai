package br.edu.ifpb.clai.backend.entity;

import br.edu.ifpb.clai.backend.model.ArquivoMedico;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "documento_medico")
public class DocumentoMedico {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_documento")
    private Integer idDocumento;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "fk_id_estudo_caso", nullable = false)
    private EstudoCaso estudoCaso;

    @Column(name = "nome_arquivo", nullable = false, length = 255)
    private String nomeArquivo;

    @Column(name = "tipo_mime", nullable = false, length = 100)
    private String tipoMime;

    @Column(name = "tamanho_bytes", nullable = false)
    private Long tamanhoBytes;

    @Column(name = "conteudo", nullable = false, columnDefinition = "bytea")
    private byte[] conteudo;

    @Column(name = "data_upload", nullable = false)
    private LocalDateTime dataUpload = LocalDateTime.now();

    protected DocumentoMedico() {
    }

    public DocumentoMedico(EstudoCaso estudoCaso, ArquivoMedico arquivo) {
        this.estudoCaso = estudoCaso;
        this.nomeArquivo = arquivo.nome();
        this.tipoMime = arquivo.tipoMime();
        this.tamanhoBytes = (long) arquivo.conteudo().length;
        this.conteudo = arquivo.conteudo();
        this.dataUpload = LocalDateTime.now();
    }

    public Integer getIdDocumento() { return idDocumento; }
    public EstudoCaso getEstudoCaso() { return estudoCaso; }
    public String getNomeArquivo() { return nomeArquivo; }
    public String getTipoMime() { return tipoMime; }
    public Long getTamanhoBytes() { return tamanhoBytes; }
    public byte[] getConteudo() { return conteudo; }
    public LocalDateTime getDataUpload() { return dataUpload; }
}
