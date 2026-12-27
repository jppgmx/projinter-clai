import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { estudantesApi } from "@/services/estudantesService";

// oxlint-disable-next-line react/only-export-components
export const rotuloEstudante = (estudante) =>
  `${estudante.nomeEstudante} (${estudante.matricula})`;

export function BuscaEstudante({ texto, selecionado, erro, aoAlterar }) {
  const [aberto, setAberto] = useState(false);
  const [ativo, setAtivo] = useState(-1);
  const [termo, setTermo] = useState("");
  const busca = texto.trim();
  const mostrar = aberto && !selecionado && busca.length >= 3;

  useEffect(() => {
    if (!mostrar) return;
    const timer = window.setTimeout(() => setTermo(busca), 250);
    return () => window.clearTimeout(timer);
  }, [busca, mostrar]);

  const consulta = useQuery({
    queryKey: ["estudantes", "sugestoes", termo],
    queryFn: () => estudantesApi.consultarPagina({ busca: termo }, 0, 5),
    enabled: mostrar && termo === busca,
    retry: false,
  });
  const aguardando = termo !== busca || consulta.isPending;
  const itens = mostrar && !aguardando ? (consulta.data?.itens ?? []) : [];
  const atual = itens[ativo];

  function fechar() {
    setAberto(false);
    setAtivo(-1);
  }

  function selecionar(item) {
    aoAlterar(rotuloEstudante(item), item.matricula);
    fechar();
  }

  function navegar(event) {
    if (event.key === "Escape" && aberto) {
      event.preventDefault();
      fechar();
    } else if (event.key === "Enter" && !selecionado) {
      event.preventDefault();
      if (atual) selecionar(atual);
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (selecionado || busca.length < 3) return;
      event.preventDefault();
      setAberto(true);
      if (itens.length) {
        setAtivo(
          event.key === "ArrowDown"
            ? (ativo + 1) % itens.length
            : ativo <= 0
              ? itens.length - 1
              : ativo - 1,
        );
      }
    }
  }

  return (
    <div className="relative min-w-0">
      <label
        htmlFor="matriculaEstudante"
        className="mb-1 block text-sm font-medium text-clai-ink"
      >
        Estudante *
      </label>
      <input
        id="matriculaEstudante"
        type="search"
        role="combobox"
        required
        autoComplete="off"
        aria-autocomplete="list"
        aria-expanded={itens.length > 0}
        aria-controls={itens.length ? "sugestoes-estudantes" : undefined}
        aria-activedescendant={atual ? `estudante-${ativo}` : undefined}
        aria-invalid={Boolean(erro)}
        aria-describedby={erro ? "erro-estudante" : "ajuda-estudante"}
        className="clai-field"
        placeholder="Nome ou matrícula"
        value={texto}
        onFocus={() => setAberto(true)}
        onBlur={fechar}
        onKeyDown={navegar}
        onChange={(event) => {
          setAtivo(-1);
          setAberto(true);
          aoAlterar(event.target.value, "");
        }}
      />
      {itens.length > 0 && (
        <ul
          id="sugestoes-estudantes"
          role="listbox"
          aria-label="Estudantes encontrados"
          className="absolute z-20 mt-1 w-full rounded-clai-control border border-clai-divider bg-clai-panel py-1 text-sm shadow-lg"
        >
          {itens.map((item, indice) => (
            <li
              key={item.matricula}
              id={`estudante-${indice}`}
              role="option"
              aria-selected={ativo === indice}
              className="cursor-pointer border-l-4 border-transparent px-3 py-2.5 wrap-anywhere aria-selected:font-semibold hover:bg-clai-subtle aria-selected:bg-clai-subtle"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => selecionar(item)}
            >
              {rotuloEstudante(item)}
            </li>
          ))}
        </ul>
      )}
      <small
        id="ajuda-estudante"
        role="status"
        className="mt-1 block text-xs text-clai-text"
      >
        {selecionado
          ? "Estudante selecionado."
          : !mostrar
            ? "Digite pelo menos 3 caracteres e selecione um estudante."
            : aguardando
              ? "Buscando estudantes…"
              : consulta.isError
                ? "Falha na busca. Saia do campo e volte para tentar novamente."
                : !itens.length
                  ? "Nenhum estudante encontrado."
                  : itens.length === 1
                    ? "1 sugestão disponível."
                    : `${itens.length} sugestões disponíveis.`}
      </small>
      {erro && (
        <small id="erro-estudante" className="block text-xs text-red-600">
          {erro}
        </small>
      )}
    </div>
  );
}
