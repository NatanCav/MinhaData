// src/services/espacosService.js

export async function getEspacos() {
  const res = await fetch("/api/espacos");
  if (!res.ok) throw new Error("Erro ao buscar espaços");
  return res.json();
}

export async function getEspacoPorSlug(slug) {
  const res = await fetch(`/api/espacos/${slug}`);
  if (!res.ok) throw new Error("Espaço não encontrado");
  return res.json();
}

// Diferente de getEspacos (pública, lista todas as organizações) — retorna
// só os espaços da organização do proprietário logado.
export async function getEspacosDoProprietario() {
  const res = await fetch("/api/espacos/minhas", { credentials: "include" });
  if (!res.ok) throw new Error("Erro ao buscar espaços");
  return res.json();
}

export async function getEspacoDoProprietarioPorSlug(slug) {
  return getEspacoPorSlug(slug);
}

export async function criarEspaco(dados) {
  const res = await fetch("/api/espacos", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(dados),
  });

  const corpo = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(corpo?.mensagem || "Não foi possível cadastrar o espaço.");
  }

  return corpo;
}

export async function excluirEspaco(slug) {
  const res = await fetch(`/api/espacos/${slug}`, {
    method: "DELETE",
    credentials: "include",
  });

  if (!res.ok) {
    const corpo = await res.json().catch(() => null);
    throw new Error(corpo?.mensagem || "Não foi possível excluir o espaço.");
  }
}

export async function uploadImagem(arquivo) {
  const formData = new FormData();
  formData.append("imagem", arquivo);

  const res = await fetch("/api/uploads", {
    method: "POST",
    credentials: "include",
    body: formData,
  });

  const corpo = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(corpo?.mensagem || "Não foi possível enviar a imagem.");
  }

  return corpo.url;
}

export async function atualizarEspaco(slug, dados) {
  const res = await fetch(`/api/espacos/${slug}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(dados),
  });

  const corpo = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(corpo?.mensagem || "Não foi possível atualizar o espaço.");
  }

  return corpo;
}
