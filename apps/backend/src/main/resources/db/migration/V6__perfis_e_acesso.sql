ALTER TABLE funcionario_conta
    DROP CONSTRAINT funcionario_conta_role_check,
    ALTER COLUMN role TYPE VARCHAR(32),
    ADD COLUMN nome VARCHAR(100),
    ADD COLUMN nivel_restricao VARCHAR(24) NOT NULL DEFAULT 'ACESSO_FUNCIONAL',
    ADD COLUMN autorizacao_saude BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN acesso_ativo BOOLEAN NOT NULL DEFAULT TRUE,
    ADD COLUMN excluida BOOLEAN NOT NULL DEFAULT FALSE,
    ADD CONSTRAINT ck_conta_perfil CHECK (role IN
        ('ADMIN', 'COORDENADOR', 'CLAI_PSICOPEDAGOGO', 'PROFESSOR', 'ALUNO_APOIADOR', 'USER')),
    ADD CONSTRAINT ck_conta_nivel CHECK (nivel_restricao IN
        ('ACESSO_FUNCIONAL', 'RESTRICAO_MODERADA', 'SUPER_RESTRICAO')),
    ADD CONSTRAINT ck_conta_excluida CHECK (NOT excluida OR NOT acesso_ativo);

UPDATE funcionario_conta SET nivel_restricao = 'SUPER_RESTRICAO' WHERE role = 'ADMIN';
