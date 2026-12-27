const CHAVE = "clai.sessao";

export async function entrar(matricula, senha) {
  await new Promise((resolve) => setTimeout(resolve, 400)); // simula a espera
  if (senha === "errada") throw new Error("Credenciais inválidas.");

  const sessao = {
    matricula,
    role: matricula.toLowerCase().startsWith("admin") ? "ADMIN" : "USUARIO",
  };
  sessionStorage.setItem(CHAVE, JSON.stringify(sessao));
  return sessao;
}

export function sessaoAtual() {
  try {
    return JSON.parse(sessionStorage.getItem(CHAVE));
  } catch {
    return null;
  }
}

export function sair() {
  sessionStorage.removeItem(CHAVE);
}
