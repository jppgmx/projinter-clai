CREATE TABLE auditoria_alteracao (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    usuario_id BIGINT,
    responsavel VARCHAR(100) NOT NULL CHECK (btrim(responsavel) <> ''),
    acao VARCHAR(32) NOT NULL,
    entidade VARCHAR(32) NOT NULL,
    entidade_id VARCHAR(64) NOT NULL CHECK (btrim(entidade_id) <> ''),
    registrado_em TIMESTAMPTZ NOT NULL
);

CREATE INDEX idx_auditoria_data ON auditoria_alteracao (registrado_em DESC, id DESC);
CREATE INDEX idx_auditoria_registro ON auditoria_alteracao (entidade, entidade_id, registrado_em DESC, id DESC);
CREATE INDEX idx_auditoria_usuario ON auditoria_alteracao (usuario_id, registrado_em DESC, id DESC);
