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

// Diferente de getEspacoPorSlug (pública) — funciona mesmo enquanto a
// organização ainda está pendente de aprovação (Etapa 5), e traz o token de
// verificação de domínio pendente, quando houver (Etapa 6).
export async function getEspacoDoProprietarioPorSlug(slug) {
  const res = await fetch(`/api/espacos/minhas/${slug}`, { credentials: "include" });
  if (!res.ok) throw new Error("Espaço não encontrado");
  return res.json();
}

export async function getEspacoPorDominio(dominio) {
  const res = await fetch(`/api/espacos/por-dominio/${dominio}`);
  if (!res.ok) throw new Error("Espaço não encontrado");
  return res.json();
}

export async function definirDominio(slug, dominio) {
  const res = await fetch(`/api/espacos/${slug}/dominio`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ dominio }),
  });

  const corpo = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(corpo?.mensagem || "Não foi possível definir o domínio.");
  }

  return corpo;
}

export async function verificarDominio(slug) {
  const res = await fetch(`/api/espacos/${slug}/dominio/verificar`, {
    method: "POST",
    credentials: "include",
  });

  const corpo = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(corpo?.mensagem || "Não foi possível verificar o domínio.");
  }

  return corpo;
}

export async function removerDominio(slug) {
  const res = await fetch(`/api/espacos/${slug}/dominio`, {
    method: "DELETE",
    credentials: "include",
  });

  if (!res.ok) {
    const corpo = await res.json().catch(() => null);
    throw new Error(corpo?.mensagem || "Não foi possível remover o domínio.");
  }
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

// Retorna { url, tipo } — tipo é "imagem" ou "video", detectado pelo
// Cloudinary a partir do conteúdo real do arquivo.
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
    throw new Error(corpo?.mensagem || "Não foi possível enviar o arquivo.");
  }

  return corpo;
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
