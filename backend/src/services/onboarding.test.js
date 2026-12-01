import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "../lib/prisma.js";
import {
  atualizarEspaco,
  buscarEspacoDaOrganizacaoPorSlug,
  buscarEspacoPorSlug,
  criarEspaco,
  listarEspacos,
  listarEspacosDaOrganizacao,
  obterDisponibilidade,
} from "./espacosService.js";
import { criarOrganizacao } from "./organizacoesService.js";
import { criarReserva } from "./reservasService.js";

// Testes de integração contra o banco real da branch dev-multi-tenant (ver
// PLANO_SAAS.md, Etapa 5) — criam e removem seus próprios dados, prefixados
// com "Teste Onboarding", para nunca tocar em dados reais da branch.
const PREFIXO_SLUG = "teste-onboarding";
const PREFIXO_NOME = "Teste Onboarding";

let usuario;

function dadosEspacoValidos(nome) {
  return {
    nome,
    tipo: "quadra",
    localizacao: "Local de teste",
    descricao: "Espaço criado para teste automatizado de onboarding.",
    preco: 100,
    unidadePreco: "dia",
    capacidade: 10,
  };
}

beforeAll(async () => {
  usuario = await prisma.user.create({
    data: {
      nome: `${PREFIXO_NOME} Owner`,
      email: `${PREFIXO_SLUG}.owner@example.com`,
      senhaHash: "hash-fake-para-teste",
    },
  });
});

afterAll(async () => {
  await prisma.reserva.deleteMany({ where: { nomeCliente: { startsWith: PREFIXO_NOME } } });
  await prisma.espaco.deleteMany({ where: { slug: { startsWith: PREFIXO_SLUG } } });
  await prisma.organization.deleteMany({ where: { nome: { startsWith: PREFIXO_NOME } } });
  await prisma.user.deleteMany({ where: { email: { startsWith: PREFIXO_SLUG } } });
});

describe("onboarding self-service de proprietários", () => {
  it("rejeita nome vazio", async () => {
    await expect(criarOrganizacao(usuario.id, { nome: "   " })).rejects.toMatchObject({
      statusCode: 400,
    });
  });

  it("cria a organização como pendente e promove o usuário a proprietário", async () => {
    const organizacao = await criarOrganizacao(usuario.id, {
      nome: `${PREFIXO_NOME} Negócio`,
    });

    expect(organizacao.status).toBe("pendente");

    const usuarioAtualizado = await prisma.user.findUnique({ where: { id: usuario.id } });
    expect(usuarioAtualizado.role).toBe("PROPRIETARIO");
  });

  it("rejeita criar uma segunda organização para o mesmo usuário", async () => {
    await expect(
      criarOrganizacao(usuario.id, { nome: `${PREFIXO_NOME} Outro Negócio` })
    ).rejects.toMatchObject({ statusCode: 409 });
  });

  describe("visibilidade pública enquanto a organização está pendente", () => {
    let organizacao;
    let espaco;

    beforeAll(async () => {
      organizacao = await prisma.organization.findFirst({ where: { ownerId: usuario.id } });

      espaco = await criarEspaco(
        dadosEspacoValidos(`${PREFIXO_NOME} Espaco`),
        organizacao.id
      );
    });

    it("o painel da própria organização continua vendo e gerenciando o espaço", async () => {
      const espacosDaOrganizacao = await listarEspacosDaOrganizacao(organizacao.id);
      expect(espacosDaOrganizacao.map((item) => item.slug)).toContain(espaco.slug);

      const atualizado = await atualizarEspaco(
        espaco.slug,
        dadosEspacoValidos(`${PREFIXO_NOME} Espaco Editado`),
        organizacao.id
      );
      expect(atualizado.nome).toBe(`${PREFIXO_NOME} Espaco Editado`);
    });

    it("o proprietário consegue reabrir o próprio espaço pelo formulário de edição", async () => {
      // buscarEspacoDaOrganizacaoPorSlug é o que o painel usa pra editar — ao
      // contrário de buscarEspacoPorSlug (pública), não pode dar 404 só
      // porque a organização ainda está pendente.
      const detalhe = await buscarEspacoDaOrganizacaoPorSlug(espaco.slug, organizacao.id);
      expect(detalhe.slug).toBe(espaco.slug);
    });

    it("não aparece na listagem pública", async () => {
      const publicos = await listarEspacos();
      expect(publicos.map((item) => item.slug)).not.toContain(espaco.slug);
    });

    it("retorna 404 na página pública de detalhe", async () => {
      await expect(buscarEspacoPorSlug(espaco.slug)).rejects.toMatchObject({ statusCode: 404 });
    });

    it("retorna 404 na disponibilidade pública", async () => {
      await expect(obterDisponibilidade(espaco.slug)).rejects.toMatchObject({ statusCode: 404 });
    });

    it("bloqueia reserva pública (mesmo sabendo o slug)", async () => {
      await expect(
        criarReserva(null, {
          espacoSlug: espaco.slug,
          datas: ["2099-03-01"],
          horarioInicio: "10:00",
          horarioFim: "12:00",
          nomeCliente: `${PREFIXO_NOME} Cliente`,
          telefoneCliente: "11999990000",
          cpfCliente: "529.982.247-25",
        })
      ).rejects.toMatchObject({ statusCode: 409 });
    });

    it("passa a ficar visível depois de aprovada", async () => {
      await prisma.organization.update({
        where: { id: organizacao.id },
        data: { status: "ativa" },
      });

      const detalhe = await buscarEspacoPorSlug(espaco.slug);
      expect(detalhe.slug).toBe(espaco.slug);

      const publicos = await listarEspacos();
      expect(publicos.map((item) => item.slug)).toContain(espaco.slug);
    });
  });
});
