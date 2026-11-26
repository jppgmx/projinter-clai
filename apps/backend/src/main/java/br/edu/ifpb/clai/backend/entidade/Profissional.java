package br.edu.ifpb.clai.backend.entidade;

import jakarta.persistence.*;

@Entity
@Table(name = "profissional")
public class Profissional {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_profissional")
    private Integer idProfissional;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "fk_id_setor", nullable = false)
    private Setor setor;

    @Column(name = "nome_profissional", nullable = false, length = 150)
    private String nomeProfissional;

    @Column(name = "papel_cargo", nullable = false, length = 100)
    private String papelCargo;

    @Column(name = "papel_cargo_outro", length = 150)
    private String papelCargoOutro;

    protected Profissional() {
    }

    public Profissional(Setor setor, String nomeProfissional, String papelCargo, String papelCargoOutro) {
        this.setor = setor;
        this.nomeProfissional = nomeProfissional;
        this.papelCargo = papelCargo;
        this.papelCargoOutro = papelCargoOutro;
    }

    public Integer getIdProfissional() { return idProfissional; }
    public Setor getSetor() { return setor; }
    public String getNomeProfissional() { return nomeProfissional; }
    public String getPapelCargo() { return papelCargo; }
    public String getPapelCargoOutro() { return papelCargoOutro; }
}
