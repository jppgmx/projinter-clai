CREATE TABLE funcionario_conta (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    matricula VARCHAR(30) NOT NULL UNIQUE CHECK (matricula <> '' AND matricula = btrim(matricula)),
    senha_hash VARCHAR(60) NOT NULL CHECK (char_length(senha_hash) = 60),
    role VARCHAR(5) NOT NULL CHECK (role IN ('USER', 'ADMIN')),
    papeis_setoriais TEXT[] NOT NULL CHECK (
        cardinality(papeis_setoriais) > 0
        AND array_position(papeis_setoriais, NULL) IS NULL
        AND array_position(papeis_setoriais, '') IS NULL
    )
);
