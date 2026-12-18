import { describe, expect, it } from "vitest";

import {
  balanceSummary,
  filterTransactions,
  spendingByCategory,
  sumExpenses,
  sumIncome,
  topExpenses,
} from "@/lib/bank/analytics";
import { answerQuestion } from "@/lib/bank/chat-engine";
import { TRANSACTIONS } from "@/lib/bank/data";
import { DEFAULT_CURRENCY, DEMO_BRL_PER_USD, convertCents, formatCents, formatMoney, toCents } from "@/lib/bank/money";
import { currentMonth, lastMonth, parsePeriod } from "@/lib/bank/period";

describe("dataset", () => {
  it("tem ao menos 18 transações com os campos exigidos", () => {
    expect(TRANSACTIONS.length).toBeGreaterThanOrEqual(18);
    for (const t of TRANSACTIONS) {
      expect(t.currency).toBe("USD");
      expect(["expense", "income", "transfer"]).toContain(t.kind);
      expect(t.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
    expect(new Set(TRANSACTIONS.map((t) => t.id)).size).toBe(TRANSACTIONS.length);
  });

  it("segue a convenção Plaid: gasto positivo, entrada negativa", () => {
    for (const t of TRANSACTIONS) {
      if (t.kind === "expense") expect(t.amount).toBeGreaterThan(0);
      if (t.kind === "income") expect(t.amount).toBeLessThan(0);
    }
  });
});

describe("saldos", () => {
  it("disponível soma só corrente e poupança: 3000, sem limite nem dívida do cartão", () => {
    const b = balanceSummary();
    expect(b.availableCash).toBe(300000);
    expect(b.currentCash).toBe(320000);
    expect(b.cardDebt).toBe(41000);
    expect(b.cardLimit).toBe(100000);
  });
});

describe("gastos", () => {
  it("usa centavos inteiros", () => {
    expect(toCents(15.99)).toBe(1599);
    expect(formatCents(123456)).toBe("US$ 1.234,56");
    expect(formatCents(-650, { sign: true })).toBe("-US$ 6,50");
  });

  it("separa pagos e pendentes em dezembro e exclui transferências", () => {
    const dec = filterTransactions({ period: currentMonth() });
    const s = sumExpenses(dec);
    expect(s.paid).toBe(119624);
    expect(s.pending).toBe(10000);
    expect(s.total).toBe(129624);
    const semTransfer = sumExpenses(dec.filter((t) => t.kind !== "transfer"));
    expect(semTransfer.total).toBe(s.total);
  });

  it("soma novembro e entradas de dezembro", () => {
    expect(sumExpenses(filterTransactions({ period: lastMonth() })).total).toBe(110619);
    expect(sumIncome(filterTransactions({ period: currentMonth() })).total).toBe(240435);
  });

  it("categorias somam o total e a maior despesa é o aluguel", () => {
    const dec = filterTransactions({ period: currentMonth() });
    const cats = spendingByCategory(dec);
    expect(cats.reduce((acc, c) => acc + c.total, 0)).toBe(129624);
    expect(cats[0]?.category).toBe("moradia");
    expect(topExpenses(dec, 1)[0]?.name).toContain("Aluguel");
  });

  it("categorias confirmadas excluem pendências e conciliam com gastos pagos", () => {
    const dec = filterTransactions({ period: currentMonth() });
    const confirmed = spendingByCategory(dec.filter((t) => !t.pending));
    expect(confirmed.reduce((sum, c) => sum + c.total, 0)).toBe(sumExpenses(dec).paid);
    expect(confirmed.every((c) => c.pending === 0)).toBe(true);
  });
  
  it("filtros sem registros resultam em totais zerados", () => {
    const result = filterTransactions({ query: "sem correspondência zzz" });
    expect(result).toEqual([]);
    expect(sumExpenses(result)).toEqual({ paid: 0, pending: 0, total: 0 });
    expect(sumIncome(result)).toEqual({ paid: 0, pending: 0, total: 0 });
    expect(spendingByCategory(result)).toEqual([]);
  });

  it("ordena da mais recente para a mais antiga", () => {
    const all = filterTransactions();
    expect(all[0]?.date).toBe("2026-12-15");
    for (let i = 1; i < all.length; i += 1) {
      expect((all[i - 1]?.date ?? "") >= (all[i]?.date ?? "")).toBe(true);
    }
  });
});

describe("períodos", () => {
  it("inclui as duas datas-limite e exclui datas externas", () => {
    const period = { start: "2026-12-14", end: "2026-12-15", label: "intervalo" };
    const result = filterTransactions({ period });
    expect(result.map((t) => t.date)).toContain(period.start);
    expect(result.map((t) => t.date)).toContain(period.end);
    expect(result.every((t) => t.date >= period.start && t.date <= period.end)).toBe(true);
    expect(filterTransactions({ period: { start: period.end, end: period.end, label: "um dia" } }))
      .toEqual(result.filter((t) => t.date === period.end));
  });

  it("reconhece mês atual, mês passado e mês por nome", () => {
    expect(parsePeriod("quanto gastei este mes")).toMatchObject({ start: "2026-12-01", end: "2026-12-15" });
    expect(parsePeriod("gastos do mes passado")).toMatchObject({ start: "2026-11-01", end: "2026-11-30" });
    expect(parsePeriod("gastos em outubro")).toMatchObject({ start: "2026-10-01", end: "2026-10-31" });
    expect(parsePeriod("ultimos 7 dias")).toMatchObject({ start: "2026-12-09", end: "2026-12-15" });
  });
});

describe("motor de respostas", () => {
  // Valores originais da amostra: as perguntas abaixo pedem a exibição em USD.
  const ask = (q: string) => answerQuestion(q, { currency: "USD" });

  it("saldo e disponível não incluem o cartão", () => {
    expect(ask("Qual é o meu saldo?").text).toContain("disponível US$ 3.000,00");
    const a = ask("Quanto tenho disponível?");
    expect(a.intent).toBe("disponivel");
    expect(a.text).toContain("US$ 3.000,00");
    expect(a.text).not.toContain("US$ 3.590,00");
  });

  it("dívida do cartão", () => {
    const a = ask("Qual a dívida do cartão?");
    expect(a.intent).toBe("divida_cartao");
    expect(a.text).toContain("US$ 410,00");
    expect(a.text).toContain("US$ 1.000,00");
  });

  it("gastos por período, categoria e conta", () => {
    expect(ask("Quanto gastei este mês?").text).toContain("US$ 1.296,24");
    expect(ask("gastos com mercado em novembro").text).toContain("US$ 112,40");
    const cartao = ask("Gastos no cartão em novembro");
    expect(cartao.intent).toBe("gastos");
    expect(cartao.text).toContain("US$ 72,39");
  });

  it("reconhece as demais intenções", () => {
    expect(ask("Últimas transações").intent).toBe("transacoes_recentes");
    expect(ask("Gastos por categoria").intent).toBe("gastos_categoria");
    expect(ask("Gastos mensais").intent).toBe("gastos_mensais");
    expect(ask("Top 5 despesas do mês").intent).toBe("top_despesas");
    expect(ask("Mostre três padrões").intent).toBe("padroes");
    expect(ask("Entradas do mês").text).toContain("US$ 2.404,35");
    expect(ask("Transferências de dezembro").intent).toBe("transferencias");
    expect(ask("minhas contas").intent).toBe("contas");
  });

  it("declara limitação fora da cobertura em vez de inventar", () => {
    expect(ask("Qual a cotação do bitcoin?").intent).toBe("fora_escopo");
    expect(ask("qual o sentido da vida").intent).toBe("desconhecida");
    expect(ask("gastos em janeiro").text).toContain("Não tenho dados");
    expect(ask("transfira 100 para a poupança").intent).toBe("acao");
    expect(ask("você está conectado ao Plaid?").text).toContain("não está conectada");
  });

  it("usa o contexto em perguntas de continuação", () => {
    const a = answerQuestion("e em novembro?", { lastIntent: "entradas", currency: "USD" });
    expect(a.intent).toBe("entradas");
    expect(a.text).toContain("US$ 2.404,10");
  });
});

describe("moeda de exibição", () => {
  it("o padrão é BRL e a taxa demonstrativa é R$ 5 por dólar", () => {
    expect(DEFAULT_CURRENCY).toBe("BRL");
    expect(DEMO_BRL_PER_USD).toBe(5);
    expect(convertCents(1, "BRL")).toBe(5);
    expect(convertCents(1, "USD")).toBe(1);
    expect(formatMoney(100000, "BRL")).toBe("R$ 5.000,00");
    expect(formatMoney(100000, "USD")).toBe("US$ 1.000,00");
    expect(formatMoney(-650, "BRL", { sign: true })).toBe("-R$ 32,50");
  });

  it("os dados originais continuam em USD", () => {
    for (const t of TRANSACTIONS) expect(t.currency).toBe("USD");
    expect(balanceSummary().availableCash).toBe(300000);
  });

  it("totais em reais são exatamente 5 vezes os totais em dólares", () => {
    const all = sumExpenses(TRANSACTIONS);
    const perTx = TRANSACTIONS.filter((t) => t.kind === "expense").reduce(
      (acc, t) => acc + convertCents(toCents(t.amount), "BRL"),
      0,
    );
    expect(convertCents(all.total, "BRL")).toBe(perTx);
    expect(convertCents(all.total, "BRL")).toBe(all.total * 5);
  });

  it("o chat responde em reais por padrão e cita a taxa", () => {
    const a = answerQuestion("Quanto tenho disponível?");
    expect(a.text).toContain("R$ 15.000,00");
    expect(a.text).not.toContain("US$ 3.000,00");
    expect(a.text).toContain("taxa demonstrativa fixa de R$ 5,00 por US$ 1,00");
    const d = answerQuestion("Qual a dívida do cartão?");
    expect(d.text).toContain("R$ 2.050,00");
    expect(d.text).toContain("R$ 5.000,00");
    expect(answerQuestion("Quanto gastei este mês?").text).toContain("R$ 6.481,20");
  });

  it("o seletor em USD e o pedido na pergunta mostram o valor original", () => {
    expect(answerQuestion("Quanto tenho disponível?", { currency: "USD" }).text).toContain("US$ 3.000,00");
    expect(answerQuestion("Qual é o meu saldo em dólares?").text).toContain("disponível US$ 3.000,00");
    expect(answerQuestion("Quanto tenho disponível em reais?", { currency: "USD" }).text).toContain("R$ 15.000,00");
  });

  it("explica a moeda e a taxa sem tratá-la como cotação real", () => {
    const a = answerQuestion("Qual a taxa de câmbio?");
    expect(a.intent).toBe("moeda");
    expect(a.text).toContain("R$ 5,00 por US$ 1,00");
    expect(a.text).toContain("não é cotação real");
    expect(answerQuestion("cotação do dólar hoje").intent).toBe("moeda");
    expect(answerQuestion("Qual a cotação do bitcoin?").intent).toBe("fora_escopo");
  });
});