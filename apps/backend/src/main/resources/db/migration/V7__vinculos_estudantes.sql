CREATE TABLE vinculo_estudante (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    usuario_id BIGINT NOT NULL REFERENCES funcionario_conta(id),
    matricula_estudante VARCHAR(30) NOT NULL REFERENCES estudante(matricula),
    UNIQUE (usuario_id, matricula_estudante)
);

CREATE INDEX idx_vinculo_matricula ON vinculo_estudante (matricula_estudante);
