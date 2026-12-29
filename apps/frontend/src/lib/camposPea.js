// Fonte única dos campos do PEA: rótulos, limites, obrigatórios e agrupamento.
export const camposPea = {
  componenteCurricular: { rotulo: "Componente curricular", max: 200, obrigatorio: true },
  semestreAno: { rotulo: "Semestre", max: 6, obrigatorio: true, dica: "Formato AAAA.1 ou AAAA.2, por exemplo 2026.1" },
  docente: { rotulo: "Docente", max: 255, obrigatorio: true },
  objetivoGeral: { rotulo: "Objetivo geral", max: 10000, obrigatorio: true, area: true },
  objetivosEspecificos: { rotulo: "Objetivos específicos", max: 10000, obrigatorio: true, area: true },
  conteudosProgramaticos: { rotulo: "Conteúdos programáticos", max: 10000, obrigatorio: true, area: true },
  metodologia: { rotulo: "Metodologia", max: 10000, obrigatorio: true, area: true },
  avaliacao: { rotulo: "Avaliação", max: 10000, obrigatorio: true, area: true },
  bibliografiaBasica: { rotulo: "Bibliografia básica", max: 10000, obrigatorio: true, area: true },
  bibliografiaComplementar: { rotulo: "Bibliografia complementar", max: 10000, area: true },
  assinaturaDocente: { rotulo: "Assinatura do docente", max: 255 },
  dataAssinatura: { rotulo: "Data da assinatura", data: true },
};

export const gruposPea = [
  { titulo: "Identificação", campos: ["componenteCurricular", "semestreAno", "docente"] },
  { titulo: "Objetivos e conteúdos", campos: ["objetivoGeral", "objetivosEspecificos", "conteudosProgramaticos"] },
  { titulo: "Metodologia e avaliação", campos: ["metodologia", "avaliacao"] },
  { titulo: "Bibliografia", campos: ["bibliografiaBasica", "bibliografiaComplementar"] },
  { titulo: "Assinatura", campos: ["assinaturaDocente", "dataAssinatura"] },
];

export const camposPeaObrigatorios = Object.keys(camposPea).filter((campo) => camposPea[campo].obrigatorio);

/** Mostra o valor salvo; data AAAA-MM-DD vira dd/mm/aaaa. */
export function valorDeExibicao(campo, valor) {
  if (!valor) return "Não informado";
  if (camposPea[campo].data) {
    const [ano, mes, dia] = valor.split("-");
    return `${dia}/${mes}/${ano}`;
  }
  return valor;
}
