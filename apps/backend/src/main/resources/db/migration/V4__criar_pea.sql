CREATE TABLE pea (
    id_pea UUID PRIMARY KEY,
    fk_id_pei UUID NOT NULL REFERENCES pei (id_pei),
    componente_curricular VARCHAR(200) NOT NULL CHECK (btrim(componente_curricular) <> ''),
    semestre_ano VARCHAR(6) NOT NULL CHECK (semestre_ano ~ '^(19[0-9]{2}|20[0-9]{2}|2100)[.][12]$'),
    docente VARCHAR(255) NOT NULL CHECK (btrim(docente) <> ''),
    objetivo_geral TEXT NOT NULL CHECK (btrim(objetivo_geral) <> ''),
    objetivos_especificos TEXT NOT NULL CHECK (btrim(objetivos_especificos) <> ''),
    conteudos_programaticos TEXT NOT NULL CHECK (btrim(conteudos_programaticos) <> ''),
    metodologia TEXT NOT NULL CHECK (btrim(metodologia) <> ''),
    avaliacao TEXT NOT NULL CHECK (btrim(avaliacao) <> ''),
    bibliografia_basica TEXT NOT NULL CHECK (btrim(bibliografia_basica) <> ''),
    bibliografia_complementar TEXT,
    assinatura_docente VARCHAR(255),
    data_assinatura DATE,
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    versao BIGINT NOT NULL DEFAULT 0
);

CREATE INDEX idx_pea_pei_semestre ON pea (fk_id_pei, semestre_ano DESC);
