import { prisma } from "../lib/prisma.js";
import { AppError } from "../middlewares/AppError.js";

const STATUS_VALIDOS = ["ativa", "pendente", "suspensa", "cancelada"];

// "Implantação" é só uma convenção de texto em Pagamento.referenteA — não
// existe um tipo de pagamento estruturado (ver registrarPagamento). Server
// e frontend concordam no mesmo termo pra reconhecer isso num relance na
// lista, sem precisar abrir o histórico de cada organização.
const REFERENCIA_IMPLANTACAO = "implanta";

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
    implantacaoPaga: organizacao.pagamentos.length > 0,
  };
}

const INCLUDE_PARA_LISTAGEM = {
  owner: { select: { nome: true, email: true } },
  espacos: { select: { id: true } },
  pagamentos: {
    where: { referenteA: { contains: REFERENCIA_IMPLANTACAO, mode: "insensitive" } },
    select: { id: true },
    take: 1,
  },
};

export async function listarOrganizacoes() {
  const organizacoes = await prisma.organization.findMany({
    orderBy: { createdAt: "desc" },
    include: INCLUDE_PARA_LISTAGEM,
  });
  return organizacoes.map(paraApi);
}

export async function atualizarStatusOrganizacao(id, novoStatus) {
  if (!STATUS_VALIDOS.includes(novoStatus)) {
    throw new AppError("Status inválido.");
  }

  const organizacao = await buscarOrganizacaoOuFalhar(id);

  const organizacaoAtualizada = await prisma.organization.update({
    where: { id: organizacao.id },
    data: { status: novoStatus },
    include: INCLUDE_PARA_LISTAGEM,
  });

  return paraApi(organizacaoAtualizada);
}

function paraApiPagamento(pagamento) {
  return {
    id: pagamento.id,
    valor: pagamento.valor,
    dataPagamento: pagamento.dataPagamento,
    referenteA: pagamento.referenteA,
    observacoes: pagamento.observacoes,
    createdAt: pagamento.createdAt,
  };
}

async function buscarOrganizacaoOuFalhar(id) {
  const idNumerico = Number(id);
  if (!Number.isInteger(idNumerico)) {
    throw new AppError("Identificador de organização inválido.");
  }

  const organizacao = await prisma.organization.findUnique({ where: { id: idNumerico } });
  if (!organizacao) {
    throw new AppError("Organização não encontrada.", 404);
  }

  return organizacao;
}

// Só registro/histórico — não altera Organization.status. Quem decide
// acesso é o próprio status, atualizado manualmente à parte (ver
// atualizarStatusOrganizacao); nenhum gateway de pagamento real ainda.
export async function registrarPagamento(organizacaoId, dados) {
  const organizacao = await buscarOrganizacaoOuFalhar(organizacaoId);

  const valor = Number(dados?.valor);
  if (!dados?.valor || Number.isNaN(valor) || valor <= 0) {
    throw new AppError("Informe um valor válido.");
  }

  const dataPagamento = new Date(dados?.dataPagamento);
  if (Number.isNaN(dataPagamento.getTime())) {
    throw new AppError("Informe uma data de pagamento válida.");
  }

  const referenteA = String(dados?.referenteA ?? "").trim();
  if (!referenteA) {
    throw new AppError("Informe a referência do pagamento (ex.: Dezembro/2026).");
  }

  const pagamento = await prisma.pagamento.create({
    data: {
      organizationId: organizacao.id,
      valor,
      dataPagamento,
      referenteA,
      observacoes: dados?.observacoes?.trim() || null,
    },
  });

  return paraApiPagamento(pagamento);
}

export async function listarPagamentos(organizacaoId) {
  await buscarOrganizacaoOuFalhar(organizacaoId);

  const pagamentos = await prisma.pagamento.findMany({
    where: { organizationId: Number(organizacaoId) },
    orderBy: { dataPagamento: "desc" },
  });

  return pagamentos.map(paraApiPagamento);
}
