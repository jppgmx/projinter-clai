CREATE TABLE pei (
    id_pei UUID PRIMARY KEY,
    fk_matricula_estudante VARCHAR(30) NOT NULL REFERENCES estudante (matricula),
    periodo_letivo VARCHAR(20) NOT NULL CHECK (btrim(periodo_letivo) <> ''),
    historico TEXT,
    necessidades_especificas TEXT,
    conhecimentos_habilidades_interesses TEXT,
    dificuldades_apresentadas TEXT,
    propostas_adaptacoes TEXT,
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    versao BIGINT NOT NULL DEFAULT 0
);

CREATE UNIQUE INDEX uq_pei_ativo_estudante ON pei (fk_matricula_estudante) WHERE ativo;
CREATE INDEX idx_pei_estudante_periodo ON pei (fk_matricula_estudante, periodo_letivo DESC);
