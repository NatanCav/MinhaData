import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "../lib/prisma.js";
import {
  buscarEspacoDaOrganizacaoPorSlug,
  buscarEspacoPorDominio,
  definirDominioPersonalizado,
  removerDominioPersonalizado,
  verificarDominioPersonalizado,
} from "./espacosService.js";

// Testes de integração contra o banco real da branch dev-multi-tenant (ver
// PLANO_SAAS.md, Etapa 6). "example.com" é um domínio reservado pela IANA
// só para documentação/testes — nunca vai ter o registro TXT esperado, o
// que deixa o caminho de falha de verificação determinístico e seguro de
// testar contra DNS real, sem depender de nenhum domínio que alguém
// realmente controle.
const PREFIXO_SLUG = "teste-dominio";
const PREFIXO_NOME = "Teste Dominio";
const DOMINIO_TESTE = "teste-dominio-etapa6.example.com";
const DOMINIO_TESTE_2 = "teste-dominio-etapa6-outro.example.com";

let organizacao;
let espaco;

function dadosEspaco(nome, slug) {
  return {
    nome,
    slug,
    descricao: "desc",
    tipo: "quadra",
    localizacao: "local",
    preco: 100,
    unidadePreco: "dia",
    capacidade: 10,
  };
}

beforeAll(async () => {
  const usuario = await prisma.user.create({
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
  espaco = await prisma.espaco.create({
    data: { ...dadosEspaco(`${PREFIXO_NOME} Espaco`, `${PREFIXO_SLUG}-espaco`), organizationId: organizacao.id },
  });
});

afterAll(async () => {
  await prisma.espaco.deleteMany({ where: { slug: { startsWith: PREFIXO_SLUG } } });
  await prisma.organization.deleteMany({ where: { nome: { startsWith: PREFIXO_NOME } } });
  await prisma.user.deleteMany({ where: { email: { startsWith: PREFIXO_SLUG } } });
});

describe("domínio personalizado", () => {
  it("rejeita formato de domínio inválido", async () => {
    await expect(
      definirDominioPersonalizado(espaco.slug, organizacao.id, "não é um domínio")
    ).rejects.toMatchObject({ statusCode: 400 });
  });

  it("bloqueia definir domínio de um espaço de outra organização", async () => {
    await expect(
      definirDominioPersonalizado(espaco.slug, organizacao.id + 999999, DOMINIO_TESTE)
    ).rejects.toMatchObject({ statusCode: 403 });
  });

  it("define o domínio como não verificado, normalizado, com um token", async () => {
    const resultado = await definirDominioPersonalizado(
      espaco.slug,
      organizacao.id,
      `https://${DOMINIO_TESTE.toUpperCase()}/pagina`
    );

    expect(resultado.dominio).toBe(DOMINIO_TESTE);
    expect(resultado.dominioVerificado).toBe(false);
    expect(resultado.tokenVerificacao).toBeTruthy();
    expect(resultado.nomeRegistroTxt).toBe(`_minhadata-verificacao.${DOMINIO_TESTE}`);
  });

  it("o proprietário consegue ver o domínio pendente e o token ao reabrir o espaço", async () => {
    const detalhe = await buscarEspacoDaOrganizacaoPorSlug(espaco.slug, organizacao.id);
    expect(detalhe.dominioPersonalizado).toBe(DOMINIO_TESTE);
    expect(detalhe.dominioVerificado).toBe(false);
    expect(detalhe.dominioTokenVerificacao).toBeTruthy();
    expect(detalhe.dominioNomeRegistroTxt).toBe(`_minhadata-verificacao.${DOMINIO_TESTE}`);
  });

  it("não resolve publicamente enquanto não verificado", async () => {
    await expect(buscarEspacoPorDominio(DOMINIO_TESTE)).rejects.toMatchObject({
      statusCode: 404,
    });
  });

  it("a verificação falha de verdade contra DNS real, sem o registro TXT", async () => {
    await expect(
      verificarDominioPersonalizado(espaco.slug, organizacao.id)
    ).rejects.toMatchObject({ statusCode: 409 });
  });

  it("rejeita definir um domínio já usado por outro espaço", async () => {
    const outroEspaco = await prisma.espaco.create({
      data: { ...dadosEspaco(`${PREFIXO_NOME} Espaco 2`, `${PREFIXO_SLUG}-espaco-2`), organizationId: organizacao.id },
    });

    await definirDominioPersonalizado(outroEspaco.slug, organizacao.id, DOMINIO_TESTE_2);

    await expect(
      definirDominioPersonalizado(espaco.slug, organizacao.id, DOMINIO_TESTE_2)
    ).rejects.toMatchObject({ statusCode: 409 });
  });

  it("remove o domínio configurado", async () => {
    await removerDominioPersonalizado(espaco.slug, organizacao.id);

    const detalhe = await buscarEspacoDaOrganizacaoPorSlug(espaco.slug, organizacao.id);
    expect(detalhe.dominioPersonalizado).toBeNull();
    expect(detalhe.dominioVerificado).toBe(false);
  });
});
