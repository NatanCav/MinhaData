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

export async function getPagamentos(organizacaoId) {
  const res = await fetch(`/api/admin/organizacoes/${organizacaoId}/pagamentos`, {
    credentials: "include",
  });
  if (!res.ok) throw new Error("Não foi possível carregar os pagamentos.");
  return res.json();
}

export async function registrarPagamento(organizacaoId, dados) {
  const res = await fetch(`/api/admin/organizacoes/${organizacaoId}/pagamentos`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(dados),
  });

  const corpo = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(corpo?.mensagem || "Não foi possível registrar o pagamento.");
  }

  return corpo;
}
