CREATE TABLE rai (
    id_rai UUID PRIMARY KEY,
    fk_id_pea UUID NOT NULL UNIQUE REFERENCES pea (id_pea),
    relacionamento_outros VARCHAR(255),
    relacionamento_comentario TEXT,
    cognitiva_outros VARCHAR(255),
    cognitiva_comentario TEXT,
    socioemocional_outros VARCHAR(255),
    socioemocional_comentario TEXT,
    avancos_gerais TEXT,
    dificuldades_aprendizagem TEXT,
    fatores_externos TEXT,
    parecer TEXT,
    data_relatorio DATE,
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    versao BIGINT NOT NULL DEFAULT 0
);

CREATE TABLE rai_relacionamento (
    fk_id_rai UUID NOT NULL REFERENCES rai (id_rai) ON DELETE CASCADE,
    tipo VARCHAR(50) NOT NULL CHECK (tipo IN (
        'AFETIVO', 'AGRESSIVO', 'SOCIALIZADO', 'ANTISSOCIAL', 'OUTROS'
    )),
    PRIMARY KEY (fk_id_rai, tipo)
);

CREATE TABLE rai_cognitiva (
    fk_id_rai UUID NOT NULL REFERENCES rai (id_rai) ON DELETE CASCADE,
    tipo VARCHAR(50) NOT NULL CHECK (tipo IN (
        'FOCO', 'MEMORIA', 'ATENCAO', 'COMPREENSAO_GERAL', 'CRIATIVIDADE',
        'RESPONSABILIDADES_SOCIAIS', 'OUTROS'
    )),
    PRIMARY KEY (fk_id_rai, tipo)
);

CREATE TABLE rai_socioemocional (
    fk_id_rai UUID NOT NULL REFERENCES rai (id_rai) ON DELETE CASCADE,
    tipo VARCHAR(50) NOT NULL CHECK (tipo IN (
        'EMPATIA', 'AUTOESTIMA', 'ETICA', 'AUTOCONHECIMENTO', 'CONFIANCA',
        'COMPROMISSO', 'AUTONOMIA', 'CRIATIVIDADE', 'PACIENCIA', 'OUTROS'
    )),
    PRIMARY KEY (fk_id_rai, tipo)
);

CREATE TABLE rai_habilidade_desenvolvida (
    fk_id_rai UUID NOT NULL REFERENCES rai (id_rai) ON DELETE CASCADE,
    ordem INTEGER NOT NULL,
    habilidade_desenvolvida TEXT NOT NULL CHECK (btrim(habilidade_desenvolvida) <> ''),
    nivel_aprendizado VARCHAR(20) NOT NULL CHECK (nivel_aprendizado IN ('SATISFATORIO', 'BOM', 'OTIMO')),
    observacoes TEXT,
    PRIMARY KEY (fk_id_rai, ordem)
);
