// Persistência do navegador: salvar as notas não pode apagar a ordenação das
// matérias; só "Sair" limpa tudo.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { acoes, CHAVE_LAYOUT } from "@/lib/cliente/loja";
import { historicoDemo } from "@/lib/demo";

function armazenamento(): Storage {
  const dados = new Map<string, string>();
  return {
    get length() {
      return dados.size;
    },
    clear: () => dados.clear(),
    getItem: (k: string) => dados.get(k) ?? null,
    key: (i: number) => Array.from(dados.keys())[i] ?? null,
    removeItem: (k: string) => {
      dados.delete(k);
    },
    setItem: (k: string, v: string) => {
      dados.set(k, String(v));
    },
  };
}

const LAYOUT = JSON.stringify({ "202623": { modo: "personalizada", ordem: ["b", "a"], ocultas: ["c"] } });

const resposta = (corpo: unknown) =>
  ({ ok: true, status: 200, json: async () => corpo }) as unknown as Response;

beforeEach(() => {
  vi.stubGlobal("localStorage", armazenamento());
  vi.stubGlobal("sessionStorage", armazenamento());
  vi.stubGlobal(
    "fetch",
    vi.fn(async () =>
      resposta({ aluno: historicoDemo().aluno, periodos: [], semestres: [], lembrado: true }),
    ),
  );
  localStorage.setItem(CHAVE_LAYOUT, LAYOUT);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("ordenação das matérias no navegador", () => {
  it("continua salva depois de entrar (que regrava o histórico)", async () => {
    expect(await acoes.entrar("aluno", "senha", true)).toBeNull();
    expect(localStorage.getItem("boletim.v1")).not.toBeNull();
    expect(localStorage.getItem(CHAVE_LAYOUT)).toBe(LAYOUT);
  });

  it("é apagada ao sair", async () => {
    await acoes.sair();
    expect(localStorage.getItem(CHAVE_LAYOUT)).toBeNull();
    expect(sessionStorage.getItem(CHAVE_LAYOUT)).toBeNull();
  });
});
