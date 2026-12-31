// Fonte única dos campos do RAI: grupos de opções, textos e níveis.
const opcoes = (pares) => pares.map(([valor, rotulo]) => ({ valor, rotulo }));
const outros = ["OUTROS", "Outros"];

export const gruposRai = [
  {
    campo: "relacionamento",
    titulo: "Relacionamento",
    opcoes: opcoes([["AFETIVO", "Afetivo"], ["AGRESSIVO", "Agressivo"], ["SOCIALIZADO", "Socializado"], ["ANTISSOCIAL", "Antissocial"], outros]),
  },
  {
    campo: "habilidadesCognitivas",
    titulo: "Habilidades cognitivas",
    opcoes: opcoes([["FOCO", "Foco"], ["MEMORIA", "Memória"], ["ATENCAO", "Atenção"], ["COMPREENSAO_GERAL", "Compreensão geral"], ["CRIATIVIDADE", "Criatividade"], ["RESPONSABILIDADES_SOCIAIS", "Responsabilidades sociais"], outros]),
  },
  {
    campo: "habilidadesSocioemocionais",
    titulo: "Habilidades socioemocionais",
    opcoes: opcoes([["EMPATIA", "Empatia"], ["AUTOESTIMA", "Autoestima"], ["ETICA", "Ética"], ["AUTOCONHECIMENTO", "Autoconhecimento"], ["CONFIANCA", "Confiança"], ["COMPROMISSO", "Compromisso"], ["AUTONOMIA", "Autonomia"], ["CRIATIVIDADE", "Criatividade"], ["PACIENCIA", "Paciência"], outros]),
  },
];

export const textosRai = {
  avancosGerais: "Avanços gerais",
  dificuldadesAprendizagem: "Dificuldades de aprendizagem",
  fatoresExternos: "Fatores externos",
  parecer: "Parecer",
};

export const niveis = opcoes([["SATISFATORIO", "Satisfatório"], ["BOM", "Bom"], ["OTIMO", "Ótimo"]]);

/** Data AAAA-MM-DD vira dd/mm/aaaa. */
export const dataBr = (data) => (data ? data.split("-").reverse().join("/") : "Não informada");
