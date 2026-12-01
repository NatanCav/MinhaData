// src/services/organizacoesService.js

export async function criarOrganizacao({ nome }) {
  const res = await fetch("/api/organizacoes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ nome }),
  });

  const corpo = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(corpo?.mensagem || "Não foi possível criar a organização.");
  }

  return corpo;
}
