import { describe, expect, it } from "vitest";
import { nomeRegistroVerificacao, tokenConfere } from "./dominioDns.js";

describe("nomeRegistroVerificacao", () => {
  it("prefixa o domínio com o nome do registro TXT esperado", () => {
    expect(nomeRegistroVerificacao("meusite.com.br")).toBe(
      "_minhadata-verificacao.meusite.com.br"
    );
  });
});

describe("tokenConfere", () => {
  it("confere quando algum registro TXT é igual ao token", () => {
    const registros = [["abc123"], ["outro-valor"]];
    expect(tokenConfere("abc123", registros)).toBe(true);
  });

  it("junta fragmentos de um mesmo registro antes de comparar", () => {
    // provedores de DNS podem quebrar o valor em pedaços de até 255 bytes
    const registros = [["abc", "123"]];
    expect(tokenConfere("abc123", registros)).toBe(true);
  });

  it("ignora espaços nas pontas do registro", () => {
    const registros = [["  abc123  "]];
    expect(tokenConfere("abc123", registros)).toBe(true);
  });

  it("não confere quando nenhum registro corresponde", () => {
    const registros = [["valor-errado"]];
    expect(tokenConfere("abc123", registros)).toBe(false);
  });

  it("não confere quando não há registros", () => {
    expect(tokenConfere("abc123", [])).toBe(false);
  });

  it("retorna falso quando não há token armazenado", () => {
    expect(tokenConfere(null, [["abc123"]])).toBe(false);
  });
});
