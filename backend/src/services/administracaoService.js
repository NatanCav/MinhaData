import { prisma } from "../lib/prisma.js";
import { AppError } from "../middlewares/AppError.js";

const STATUS_VALIDOS = ["ativa", "pendente", "suspensa", "cancelada"];

function paraApi(organizacao) {
  return {
    id: organizacao.id,
    nome: organizacao.nome,
    status: organizacao.status,
    createdAt: organizacao.createdAt,
    owner: {
      nome: organizacao.owner.nome,
      email: organizacao.owner.email,
    },
    totalEspacos: organizacao.espacos.length,
  };
}

export async function listarOrganizacoes() {
  const organizacoes = await prisma.organization.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      owner: { select: { nome: true, email: true } },
      espacos: { select: { id: true } },
    },
  });
  return organizacoes.map(paraApi);
}

export async function atualizarStatusOrganizacao(id, novoStatus) {
  const idNumerico = Number(id);
  if (!Number.isInteger(idNumerico)) {
    throw new AppError("Identificador de organização inválido.");
  }

  if (!STATUS_VALIDOS.includes(novoStatus)) {
    throw new AppError("Status inválido.");
  }

  const organizacao = await prisma.organization.findUnique({ where: { id: idNumerico } });
  if (!organizacao) {
    throw new AppError("Organização não encontrada.", 404);
  }

  const organizacaoAtualizada = await prisma.organization.update({
    where: { id: idNumerico },
    data: { status: novoStatus },
    include: {
      owner: { select: { nome: true, email: true } },
      espacos: { select: { id: true } },
    },
  });

  return paraApi(organizacaoAtualizada);
}
