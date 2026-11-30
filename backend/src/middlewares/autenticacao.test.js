import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "../lib/prisma.js";
import { exigirProprietario } from "./autenticacao.js";

// Testes de integração contra o banco real da branch dev-multi-tenant — o
// critério de conclusão da Etapa 8 (PLANO_SAAS.md) é exatamente este:
// suspender uma organização bloqueia o acesso administrativo dela.
const PREFIXO_SLUG = "teste-middleware";
const PREFIXO_NOME = "Teste Middleware";

let usuario;
let organizacao;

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
    data: { nome: `${PREFIXO_NOME} Org`, status: "ativa", ownerId: usuario.id },
  });
});

afterAll(async () => {
  await prisma.organization.deleteMany({ where: { nome: { startsWith: PREFIXO_NOME } } });
  await prisma.user.deleteMany({ where: { email: { startsWith: PREFIXO_SLUG } } });
});

function chamarExigirProprietario(usuarioId) {
  return new Promise((resolve) => {
    const req = { usuarioId };
    exigirProprietario(req, {}, (erro) => resolve({ erro, req }));
  });
}

describe("exigirProprietario", () => {
  it("permite acesso quando a organização está ativa", async () => {
    const { erro, req } = await chamarExigirProprietario(usuario.id);
    expect(erro).toBeUndefined();
    expect(req.organizacaoId).toBe(organizacao.id);
  });

  it("permite acesso quando a organização está pendente (onboarding, Etapa 5)", async () => {
    await prisma.organization.update({ where: { id: organizacao.id }, data: { status: "pendente" } });

    const { erro, req } = await chamarExigirProprietario(usuario.id);
    expect(erro).toBeUndefined();
    expect(req.organizacaoId).toBe(organizacao.id);
  });

  it("bloqueia acesso quando a organização está suspensa", async () => {
    await prisma.organization.update({ where: { id: organizacao.id }, data: { status: "suspensa" } });

    const { erro, req } = await chamarExigirProprietario(usuario.id);
    expect(erro).toMatchObject({ statusCode: 403 });
    expect(req.organizacaoId).toBeUndefined();
  });

  it("bloqueia acesso quando a organização está cancelada", async () => {
    await prisma.organization.update({ where: { id: organizacao.id }, data: { status: "cancelada" } });

    const { erro } = await chamarExigirProprietario(usuario.id);
    expect(erro).toMatchObject({ statusCode: 403 });
  });

  it("volta a permitir acesso quando a organização é reativada", async () => {
    await prisma.organization.update({ where: { id: organizacao.id }, data: { status: "ativa" } });

    const { erro, req } = await chamarExigirProprietario(usuario.id);
    expect(erro).toBeUndefined();
    expect(req.organizacaoId).toBe(organizacao.id);
  });
});
