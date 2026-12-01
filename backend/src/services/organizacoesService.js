import { prisma } from "../lib/prisma.js";
import { AppError } from "../middlewares/AppError.js";

// Nesta primeira versão, 1 User (PROPRIETARIO) administra exatamente 1
// Organization — por isso basta buscar pelo ownerId, sem precisar de
// seletor explícito de organização. Organization.ownerId é @unique no
// banco, então essa é uma busca por chave única, não uma suposição.
export async function buscarOrganizacaoDoProprietario(usuarioId) {
  return prisma.organization.findUnique({ where: { ownerId: usuarioId } });
}

function paraApi(organizacao) {
  return {
    id: organizacao.id,
    nome: organizacao.nome,
    status: organizacao.status,
  };
}

// Onboarding self-service (PLANO_SAAS.md, Etapa 5): qualquer usuário logado
// pode criar sua própria organização, sem precisar de promoção manual via
// SQL. Nasce como "pendente" — o proprietário já pode configurar o painel e
// cadastrar espaços, mas eles só ficam visíveis ao público (e aceitam
// reservas) depois que a organização é aprovada manualmente. Isso contém o
// abuso de contas criando organizações vazias sem precisar de moderação
// automática: o pior caso é "linhas inativas no banco", nunca exposição
// pública ou reservas reais.
export async function criarOrganizacao(usuarioId, dados) {
  const nome = String(dados?.nome ?? "").trim();
  if (!nome) {
    throw new AppError("Informe o nome do seu negócio.");
  }

  const existente = await buscarOrganizacaoDoProprietario(usuarioId);
  if (existente) {
    throw new AppError("Você já tem uma organização cadastrada.", 409);
  }

  try {
    const organizacao = await prisma.$transaction(async (tx) => {
      const novaOrganizacao = await tx.organization.create({
        data: { nome, ownerId: usuarioId, status: "pendente" },
      });
      await tx.user.update({ where: { id: usuarioId }, data: { role: "PROPRIETARIO" } });
      return novaOrganizacao;
    });

    return paraApi(organizacao);
  } catch (erro) {
    // ownerId é @unique — fecha a corrida entre o find acima e este create
    // (duas chamadas concorrentes não conseguem mais criar 2 organizações
    // para o mesmo usuário; a segunda cai aqui em vez de duplicar).
    if (erro.code === "P2002") {
      throw new AppError("Você já tem uma organização cadastrada.", 409);
    }
    throw erro;
  }
}
