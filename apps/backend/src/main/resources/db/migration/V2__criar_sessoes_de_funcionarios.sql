CREATE TABLE funcionario_sessao (
    jti VARCHAR(36) PRIMARY KEY,
    matricula VARCHAR(30) NOT NULL REFERENCES funcionario_conta (matricula)
        ON UPDATE CASCADE ON DELETE CASCADE,
    criada_em TIMESTAMPTZ NOT NULL,
    revogada_em TIMESTAMPTZ
);

CREATE INDEX funcionario_sessao_matricula_idx ON funcionario_sessao (matricula);
