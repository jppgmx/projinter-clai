-- ==============================================================================
-- CLAI - Schema Unificado de Banco de Dados (PostgreSQL)
-- ==============================================================================
-- Este arquivo consolida todas as entidades do sistema:
-- 1. setor
-- 2. curso
-- 3. profissional
-- 4. estudante
-- 5. estudo_de_caso (Anamnese, Situação e Assinaturas)
-- 6. plano_acao_clai (Plano de Ação CLAI)
-- 7. documento_medico (Laudos e Documentos Anexos)
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. SETOR
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS setor (
    id_setor SERIAL PRIMARY KEY,
    sigla_nome VARCHAR(100) NOT NULL,
    sigla_nome_outro VARCHAR(150),
    campus VARCHAR(150) NOT NULL DEFAULT 'IFPB - Campus Cajazeiras',
    CONSTRAINT chk_setor_sigla CHECK (
        sigla_nome IN (
            'CLAI', 'COPED', 'CAEST', 'Coordenação de Curso',
            'Setor Pedagógico', 'Docente', 'Outro'
        )
    ),
    CONSTRAINT chk_setor_outro CHECK (
        sigla_nome <> 'Outro' OR sigla_nome_outro IS NOT NULL
    )
);

-- ------------------------------------------------------------------------------
-- 2. CURSO
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS curso (
    id_curso SERIAL PRIMARY KEY,
    nome_curso VARCHAR(150) NOT NULL UNIQUE
);

-- ------------------------------------------------------------------------------
-- 3. PROFISSIONAL
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS profissional (
    id_profissional SERIAL PRIMARY KEY,
    fk_id_setor INTEGER NOT NULL,
    nome_profissional VARCHAR(150) NOT NULL,
    papel_cargo VARCHAR(100) NOT NULL,
    papel_cargo_outro VARCHAR(150),
    CONSTRAINT fk_profissional_setor
        FOREIGN KEY (fk_id_setor) REFERENCES setor (id_setor) ON DELETE RESTRICT,
    CONSTRAINT chk_profissional_papel CHECK (
        papel_cargo IN (
            'Docente', 'Psicopedagogo(a)', 'Coordenador(a) da CLAI',
            'Coordenador(a) de Curso', 'Responsável Setor Pedagógico',
            'Técnico CLAI', 'Assistente Inclusivo', 'Monitor', 'Cuidador', 'Outro'
        )
    ),
    CONSTRAINT chk_profissional_papel_outro CHECK (
        papel_cargo <> 'Outro' OR papel_cargo_outro IS NOT NULL
    )
);

-- ------------------------------------------------------------------------------
-- 4. ESTUDANTE
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS estudante (
    matricula VARCHAR(30) PRIMARY KEY,
    fk_id_curso INTEGER NOT NULL,
    turma VARCHAR(50) NOT NULL,
    nome_estudante VARCHAR(150) NOT NULL,
    periodo_ingresso VARCHAR(20) NOT NULL,
    data_nascimento_idade VARCHAR(60) NOT NULL,
    telefone_estudante VARCHAR(30),
    email_estudante VARCHAR(150),
    nome_responsavel VARCHAR(150),
    grau_parentesco VARCHAR(60),
    telefone_responsavel VARCHAR(30),
    email_responsavel VARCHAR(150),
    CONSTRAINT fk_estudante_curso
        FOREIGN KEY (fk_id_curso) REFERENCES curso (id_curso) ON DELETE RESTRICT
);

-- ------------------------------------------------------------------------------
-- 5. ESTUDO DE CASO
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS estudo_de_caso (
    id_estudo_caso SERIAL PRIMARY KEY,
    fk_matricula_estudante VARCHAR(30) NOT NULL,
    fk_profissional_responsavel INTEGER NOT NULL,
    fk_psicopedagogo_assinatura INTEGER,
    fk_coordenador_clai_assinatura INTEGER,

    -- Seção 1: Dados do Atendimento
    periodo_letivo VARCHAR(20) NOT NULL,
    datas_atendimento_anamnese TEXT NOT NULL,

    -- Seção 2: Motivo do Encaminhamento e Demanda Inicial
    origem_encaminhamento VARCHAR(50) NOT NULL,
    origem_encaminhamento_outro VARCHAR(150),
    motivo_principal TEXT NOT NULL,
    demanda_estudante TEXT,
    demanda_familia_responsavel TEXT,
    demanda_equipe_escolar TEXT,

    -- Seção 3: Dados sobre a Necessidade Específica e Documentação
    deficiencia_necessidade_informada TEXT NOT NULL,
    diagnosticos TEXT,
    docs_comprobatorios_flag_quais TEXT NOT NULL,
    data_profissional_docs TEXT,
    condicao_associada_flag_quais TEXT NOT NULL,
    medicacao_continua_flag_quais TEXT NOT NULL,
    encaminhamentos_anteriores TEXT,
    servicos_apoio_atuais_anteriores TEXT,

    -- Seção 4: Anamnese - Histórico de Desenvolvimento e Vida Escolar
    historico_escolar TEXT,
    experiencias_escolares_positivas TEXT,
    experiencias_negativas_barreiras TEXT,
    adaptacoes_recursos_utilizados_resultados TEXT,
    objetivos_conhecimentos_consolidados TEXT,
    areas_disciplinas_maior_facilidade TEXT,
    areas_disciplinas_maior_dificuldade TEXT,

    -- Seção 5: Perfil de Aprendizagem, Comunicação, Participação e Autonomia
    comunicacao_compreensao_orientacoes TEXT,
    leitura_escrita_linguagem TEXT,
    raciocinio_logico_matematico TEXT,
    atencao_memoria_funcoes_executivas TEXT,
    organizacao_planejamento_tarefas TEXT,
    interacao_social_participacao_sala TEXT,
    aspectos_sensoriais_relevantes TEXT,
    mobilidade_acesso_fisico_tecnologias TEXT,
    autonomia_contexto_familiar TEXT,
    autonomia_contexto_escolar TEXT,
    estrategias_favorecem_aprendizagem TEXT,
    situacoes_dificultam_desorganizam_aprendizagem TEXT,

    -- Seção 6: Contexto Psicossocial e Escolha/Pertencimento ao Curso
    relacao_curso_expectativas TEXT,
    rede_apoio_familiar_social TEXT,
    conflitos_fatores_psicossociais TEXT,
    observacoes_frequencia_rotina_permanencia TEXT,

    -- Seção 7: Potencialidades, Interesses e Recursos do(a) Estudante
    potencialidades_academicas TEXT,
    interesses_habilidades TEXT,
    formas_preferenciais_aprender TEXT,
    recursos_pessoais_tecnologicos TEXT,

    -- Seção 9: Síntese Psicopedagógica do Estudo de Caso
    sintese_a_identificacao_necessidades TEXT,
    sintese_b_avancos_objetivos_alcancados TEXT,
    sintese_c_dificuldades_barreiras_educacionais TEXT,
    sintese_d_potencialidades_condicoes_facilitadoras TEXT,
    sintese_e_principais_demandas_identificadas TEXT,

    -- Seção 10: Checklist de Apoios/Adaptações a Considerar e Assinaturas
    checklist_acessibilidade_ambiente TEXT,
    checklist_comunicacao_materiais TEXT,
    checklist_metodologia TEXT,
    checklist_avaliacao TEXT,
    checklist_curriculo TEXT,
    checklist_apoios_institucionais TEXT,
    apoios_externos_encaminhamentos TEXT,
    assinatura_psicopedagogo TEXT,
    assinatura_coordenador_clai TEXT,
    data_fechamento DATE,

    -- Situação do Estudo de Caso (Arquivamento e Trancamento)
    arquivado BOOLEAN NOT NULL DEFAULT FALSE,
    data_arquivamento TIMESTAMP,
    motivo_arquivamento TEXT,
    trancado BOOLEAN NOT NULL DEFAULT FALSE,
    data_trancamento TIMESTAMP,
    justificativa_trancamento TEXT,

    CONSTRAINT fk_ec_estudante
        FOREIGN KEY (fk_matricula_estudante) REFERENCES estudante (matricula) ON DELETE CASCADE,
    CONSTRAINT fk_ec_prof_responsavel
        FOREIGN KEY (fk_profissional_responsavel) REFERENCES profissional (id_profissional) ON DELETE RESTRICT,
    CONSTRAINT fk_ec_psicopedagogo
        FOREIGN KEY (fk_psicopedagogo_assinatura) REFERENCES profissional (id_profissional) ON DELETE SET NULL,
    CONSTRAINT fk_ec_coordenador_clai
        FOREIGN KEY (fk_coordenador_clai_assinatura) REFERENCES profissional (id_profissional) ON DELETE SET NULL,
    CONSTRAINT chk_ec_origem_encaminhamento CHECK (
        origem_encaminhamento IN (
            'CLAI', 'COPED', 'CAEST', 'Coordenação de Curso',
            'Docente', 'Família', 'Estudante', 'Outro'
        )
    ),
    CONSTRAINT chk_ec_origem_outro CHECK (
        origem_encaminhamento <> 'Outro' OR origem_encaminhamento_outro IS NOT NULL
    )
);

CREATE INDEX IF NOT EXISTS idx_estudo_caso_estudante ON estudo_de_caso (fk_matricula_estudante);
CREATE INDEX IF NOT EXISTS idx_estudo_caso_arquivado ON estudo_de_caso (arquivado);
CREATE INDEX IF NOT EXISTS idx_estudo_caso_trancado ON estudo_de_caso (trancado);

-- ------------------------------------------------------------------------------
-- 6. PLANO DE AÇÃO CLAI
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS plano_acao_clai (
    id_plano_acao SERIAL PRIMARY KEY,
    fk_matricula_estudante VARCHAR(30) NOT NULL,
    fk_id_estudo_caso INTEGER NOT NULL,

    periodo_letivo VARCHAR(20) NOT NULL,
    comorbidade_relevante_flag_quais TEXT NOT NULL,
    medicacao_continua_flag_quais TEXT NOT NULL,
    frequenta_servicos_apoio_flag_quais TEXT NOT NULL,
    apresentou_docs_comprobatorios_flag_quais TEXT NOT NULL,
    identificacao_necessidades_consideracoes TEXT NOT NULL,
    relato_avancos_dificuldades_potencialidades TEXT NOT NULL,
    principais_demandas_caso TEXT NOT NULL,
    propostas_iniciais_intervencao TEXT NOT NULL,
    assinatura_coordenador_clai TEXT,
    data_emissao DATE NOT NULL DEFAULT CURRENT_DATE,

    CONSTRAINT fk_pa_estudante
        FOREIGN KEY (fk_matricula_estudante) REFERENCES estudante (matricula) ON DELETE CASCADE,
    CONSTRAINT fk_pa_estudo_caso
        FOREIGN KEY (fk_id_estudo_caso) REFERENCES estudo_de_caso (id_estudo_caso) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_plano_acao_estudante ON plano_acao_clai (fk_matricula_estudante);
CREATE INDEX IF NOT EXISTS idx_plano_acao_estudo_caso ON plano_acao_clai (fk_id_estudo_caso);

-- ------------------------------------------------------------------------------
-- 7. DOCUMENTO MÉDICO (Laudos e Comprovantes)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS documento_medico (
    id_documento SERIAL PRIMARY KEY,
    fk_id_estudo_caso INTEGER NOT NULL,
    nome_arquivo VARCHAR(255) NOT NULL,
    tipo_mime VARCHAR(100) NOT NULL,
    tamanho_bytes BIGINT NOT NULL,
    conteudo BYTEA NOT NULL,
    data_upload TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_documento_estudo_caso
        FOREIGN KEY (fk_id_estudo_caso) REFERENCES estudo_de_caso (id_estudo_caso) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_documento_medico_estudo ON documento_medico (fk_id_estudo_caso);

-- ------------------------------------------------------------------------------
-- 8. CARGA INICIAL PARA DESENVOLVIMENTO (Seed Data)
-- ------------------------------------------------------------------------------
INSERT INTO setor (id_setor, sigla_nome, campus) VALUES
    (1, 'CLAI', 'IFPB - Campus Cajazeiras'),
    (2, 'COPED', 'IFPB - Campus Cajazeiras'),
    (3, 'CAEST', 'IFPB - Campus Cajazeiras'),
    (4, 'Coordenação de Curso', 'IFPB - Campus Cajazeiras'),
    (5, 'Setor Pedagógico', 'IFPB - Campus Cajazeiras'),
    (6, 'Docente', 'IFPB - Campus Cajazeiras')
ON CONFLICT (id_setor) DO NOTHING;

INSERT INTO curso (id_curso, nome_curso) VALUES
    (1, 'Técnico Integrado em Informática'),
    (2, 'Técnico Integrado em Edificações'),
    (3, 'Técnico Integrado em Eletromecânica'),
    (4, 'Bacharelado em Engenharia Civil'),
    (5, 'Bacharelado em Engenharia de Computação'),
    (6, 'Licenciatura em Matemática')
ON CONFLICT (id_curso) DO NOTHING;

INSERT INTO profissional (id_profissional, fk_id_setor, nome_profissional, papel_cargo) VALUES
    (1, 1, 'Coordenação CLAI', 'Coordenador(a) da CLAI'),
    (2, 1, 'Equipe Psicopedagógica', 'Psicopedagogo(a)')
ON CONFLICT (id_profissional) DO NOTHING;

-- Sincroniza as sequências dos IDs com a carga inicial
SELECT setval(pg_get_serial_sequence('setor', 'id_setor'), COALESCE(MAX(id_setor), 1)) FROM setor;
SELECT setval(pg_get_serial_sequence('curso', 'id_curso'), COALESCE(MAX(id_curso), 1)) FROM curso;
SELECT setval(pg_get_serial_sequence('profissional', 'id_profissional'), COALESCE(MAX(id_profissional), 1)) FROM profissional;
