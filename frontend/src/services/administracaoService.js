// src/services/administracaoService.js

export async function getOrganizacoes() {
  const res = await fetch("/api/admin/organizacoes", { credentials: "include" });
  if (!res.ok) throw new Error("Não foi possível carregar as organizações.");
  return res.json();
}

export async function atualizarStatusOrganizacao(id, status) {
  const res = await fetch(`/api/admin/organizacoes/${id}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ status }),
  });

  const corpo = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(corpo?.mensagem || "Não foi possível atualizar o status.");
  }

  return corpo;
}
