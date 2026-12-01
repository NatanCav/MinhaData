import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "../lib/prisma.js";
import {
  atualizarStatusOrganizacao,
  listarOrganizacoes,
  listarPagamentos,
  registrarPagamento,
} from "./administracaoService.js";
import { listarEspacos } from "./espacosService.js";

// Testes de integração contra o banco real da branch dev-multi-tenant (ver
// PLANO_SAAS.md, Etapa 7) — criam e removem seus próprios dados, prefixados
// com "Teste Admin", para nunca tocar em dados reais da branch.
const PREFIXO_SLUG = "teste-admin";
const PREFIXO_NOME = "Teste Admin";

let usuario;
let organizacao;
let espaco;

beforeAll(async () => {
  usuario = await prisma.user.create({
    data: {
      nome: `${PREFIXO_NOME} Owner`,
      email: `${PREFIXO_SLUG}.owner@example.com`,
      senhaHash: "hash-fake-para-teste",
      role: "PROPRIETARIO",
    },
  });
  organizacao = await prisma.organization.create({
    data: { nome: `${PREFIXO_NOME} Org`, status: "pendente", ownerId: usuario.id },
  });
  espaco = await prisma.espaco.create({
    data: {
      nome: `${PREFIXO_NOME} Espaco`,
      slug: `${PREFIXO_SLUG}-espaco`,
      descricao: "desc",
      tipo: "quadra",
      localizacao: "local",
      preco: 100,
      unidadePreco: "dia",
      capacidade: 10,
      organizationId: organizacao.id,
    },
  });
});

afterAll(async () => {
  await prisma.pagamento.deleteMany({ where: { organizationId: organizacao.id } });
  await prisma.espaco.deleteMany({ where: { slug: { startsWith: PREFIXO_SLUG } } });
  await prisma.organization.deleteMany({ where: { nome: { startsWith: PREFIXO_NOME } } });
  await prisma.user.deleteMany({ where: { email: { startsWith: PREFIXO_SLUG } } });
});

describe("administração da plataforma", () => {
  it("listarOrganizacoes traz a organização de teste com owner e total de espaços", async () => {
    const organizacoes = await listarOrganizacoes();
    const encontrada = organizacoes.find((item) => item.id === organizacao.id);

    expect(encontrada).toBeTruthy();
    expect(encontrada.status).toBe("pendente");
    expect(encontrada.owner).toEqual({ nome: usuario.nome, email: usuario.email });
    expect(encontrada.totalEspacos).toBe(1);
    expect(encontrada.implantacaoPaga).toBe(false);
  });

  it("rejeita status inválido", async () => {
    await expect(atualizarStatusOrganizacao(organizacao.id, "qualquer-coisa")).rejects.toMatchObject({
      statusCode: 400,
    });
  });

  it("rejeita id inexistente", async () => {
    await expect(atualizarStatusOrganizacao(999999999, "ativa")).rejects.toMatchObject({
      statusCode: 404,
    });
  });

  it("aprova (ativa) a organização pendente", async () => {
    const atualizada = await atualizarStatusOrganizacao(organizacao.id, "ativa");
    expect(atualizada.status).toBe("ativa");

    const entidade = await prisma.organization.findUnique({ where: { id: organizacao.id } });
    expect(entidade.status).toBe("ativa");
  });

  it("suspende a organização", async () => {
    const atualizada = await atualizarStatusOrganizacao(organizacao.id, "suspensa");
    expect(atualizada.status).toBe("suspensa");
  });

  it("espaço de organização suspensa não fica visível ao público", async () => {
    const publicos = await listarEspacos();
    expect(publicos.map((item) => item.slug)).not.toContain(espaco.slug);
  });

  describe("registro manual de pagamento", () => {
    it("rejeita organização inexistente", async () => {
      await expect(
        registrarPagamento(999999999, { valor: 59.9, dataPagamento: "2026-12-01", referenteA: "Dezembro/2026" })
      ).rejects.toMatchObject({ statusCode: 404 });
    });

    it("rejeita valor inválido", async () => {
      await expect(
        registrarPagamento(organizacao.id, { valor: 0, dataPagamento: "2026-12-01", referenteA: "Dezembro/2026" })
      ).rejects.toMatchObject({ statusCode: 400 });
    });

    it("rejeita data inválida", async () => {
      await expect(
        registrarPagamento(organizacao.id, { valor: 59.9, dataPagamento: "não é uma data", referenteA: "Dezembro/2026" })
      ).rejects.toMatchObject({ statusCode: 400 });
    });

    it("rejeita referência vazia", async () => {
      await expect(
        registrarPagamento(organizacao.id, { valor: 59.9, dataPagamento: "2026-12-01", referenteA: "   " })
      ).rejects.toMatchObject({ statusCode: 400 });
    });

    it("registra o pagamento e aparece no histórico, do mais recente para o mais antigo", async () => {
      await registrarPagamento(organizacao.id, {
        valor: 500,
        dataPagamento: "2026-11-01",
        referenteA: "Implantação",
      });
      await registrarPagamento(organizacao.id, {
        valor: 59.9,
        dataPagamento: "2026-12-01",
        referenteA: "Dezembro/2026",
        observacoes: "Pago via Pix",
      });

      const pagamentos = await listarPagamentos(organizacao.id);
      expect(pagamentos).toHaveLength(2);
      expect(pagamentos[0].referenteA).toBe("Dezembro/2026");
      expect(pagamentos[0].observacoes).toBe("Pago via Pix");
      expect(pagamentos[1].referenteA).toBe("Implantação");

      const organizacoes = await listarOrganizacoes();
      const encontrada = organizacoes.find((item) => item.id === organizacao.id);
      expect(encontrada.implantacaoPaga).toBe(true);
    });
  });
});
