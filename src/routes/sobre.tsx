import { createFileRoute, Link } from "@tanstack/react-router";
import { Calculator, Database, Lock, MessagesSquare, Server, ShieldCheck } from "lucide-react";

import { McpExplainer } from "@/components/mcp-explainer";
import { ACCOUNTS, APP_NAME, DATA_SOURCE, DATA_START, REFERENCE_DATE, TRANSACTIONS } from "@/lib/bank/data";
import { DEMO_RATE_LABEL, formatDateBR } from "@/lib/bank/money";

const TITLE = "Sobre e arquitetura | Nashugo AI — DIO (demonstração)";
const DESCRIPTION =
  "Como o MVP do Nashugo AI — DIO funciona: dados locais sintéticos, motor de respostas determinístico e o caminho para uma integração futura.";

export const Route = createFileRoute("/sobre")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SobrePage,
});

const PRINCIPLES = [
  {
    icon: Database,
    title: "Uma única fonte de dados",
    text: "Chat, cartões de conta, gráficos e tabelas leem a mesma amostra local. Não existem números digitados à mão em outras telas.",
  },
  {
    icon: Calculator,
    title: "Cálculo em centavos inteiros",
    text: "Cada valor é convertido para centavos antes de somar, o que evita erros de arredondamento. Transferências ficam fora dos gastos; pendentes e pagos são separados.",
  },
  {
    icon: MessagesSquare,
    title: "Respostas determinísticas",
    text: "O assistente reconhece a intenção, o período, a categoria e a conta por regras fixas. A mesma pergunta gera sempre a mesma resposta, sem modelo de linguagem.",
  },
  {
    icon: ShieldCheck,
    title: "Sem inventar valores",
    text: "Fora da cobertura da amostra, o assistente declara a limitação. Ele também não executa operações nem faz recomendações.",
  },
];

const RULES = [
  "Saída é positiva e entrada é negativa nos dados, seguindo a convenção do Plaid.",
  "O cartão de crédito é tratado como dívida. Limite e dívida nunca somam ao saldo disponível.",
  "Disponível total = disponível da conta corrente + disponível da poupança.",
  "Gastos consideram apenas lançamentos do tipo gasto. Transferências e pagamentos de fatura ficam fora.",
  "Gastos pendentes e pagos aparecem em linhas separadas.",
  "Transações recentes são ordenadas da mais nova para a mais antiga.",
  `Os dados ficam em dólares (USD). A exibição padrão é em reais, convertida no último passo pela taxa demonstrativa fixa de ${DEMO_RATE_LABEL}; o seletor R$ / US$ mostra o valor original.`,
  "A conversão multiplica centavos inteiros por uma taxa inteira, então totais em reais são sempre exatamente a taxa vezes os totais em dólares.",
];

function SobrePage() {
  return (
    <div className="mx-auto w-full max-w-4xl space-y-10 p-4 sm:p-8">
      <header className="rounded-2xl bg-brand-gradient p-6 text-brand-deep-foreground shadow-soft sm:p-8">
        <p className="text-sm font-medium opacity-90">Desafio final DIO · MVP demonstrativo</p>
        <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">Sobre o {APP_NAME}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed opacity-95 sm:text-base">
          Um banco educativo para praticar perguntas sobre finanças pessoais. Esta etapa usa somente uma {DATA_SOURCE}:
          {" "}
          {ACCOUNTS.length} contas e {TRANSACTIONS.length} transações fictícias, de {formatDateBR(DATA_START)} a{" "}
          {formatDateBR(REFERENCE_DATE)}.
        </p>
      </header>

      <section aria-labelledby="principios">
        <h2 id="principios" className="text-xl font-semibold">Como funciona</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {PRINCIPLES.map((p) => (
            <li key={p.title} className="rounded-xl border bg-card p-4 shadow-soft">
              <span className="flex size-9 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                <p.icon className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-3 text-base font-semibold">{p.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{p.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="arquitetura">
        <h2 id="arquitetura" className="text-xl font-semibold">Arquitetura desta etapa</h2>
        <p className="mt-2 text-sm text-muted-foreground">Tudo roda no navegador. Não há servidor de dados, chaves ou chamadas externas.</p>
        <pre
          tabIndex={0}
          aria-label="Diagrama da arquitetura em texto"
          className="mt-4 overflow-x-auto rounded-xl border bg-card p-4 text-xs leading-relaxed shadow-soft sm:text-sm"
        >{`Pergunta do usuário
        │
        ▼
Motor de respostas (regras fixas)
  ├─ reconhece intenção, período, categoria e conta
  └─ consulta ──► Cálculos (centavos inteiros)
                        │
                        ▼
              Amostra local sintética
              (contas + transações)
                        ▲
                        │
Painel, gráficos e tabelas ──┘

Histórico de conversas ──► armazenamento do navegador
                           (apenas perguntas e respostas)`}</pre>
      </section>

      <section aria-labelledby="regras">
        <h2 id="regras" className="text-xl font-semibold">Regras de cálculo</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
          {RULES.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="sintetico">
        <h2 id="sintetico" className="text-xl font-semibold">O que é sintético e o que é real</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <article className="rounded-xl border bg-card p-4 shadow-soft">
            <h3 className="text-base font-semibold">Dados sintéticos (tudo o que aparece)</h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-muted-foreground">
              <li>As {ACCOUNTS.length} contas, seus saldos, finais de conta e o limite do cartão.</li>
              <li>As {TRANSACTIONS.length} transações, incluindo datas, valores, categorias e nomes de estabelecimentos.</li>
              <li>A data de referência {formatDateBR(REFERENCE_DATE)}, usada no lugar da data de hoje.</li>
              <li>A taxa de {DEMO_RATE_LABEL}: escolhida para a demonstração, não é cotação real.</li>
            </ul>
          </article>
          <article className="rounded-xl border bg-card p-4 shadow-soft">
            <h3 className="text-base font-semibold">Integrações reais (nenhuma nesta etapa)</h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-muted-foreground">
              <li>Não há conexão com banco, Pluggy, Plaid, servidor MCP ou serviço de câmbio.</li>
              <li>Nenhuma chamada a esses provedores foi feita ou testada, então não existem resultados reais a mostrar.</li>
              <li>Não há credenciais, contas reais, servidor de dados nem modelo de linguagem.</li>
              <li>O que foi verificado são os cálculos e as respostas sobre a amostra local, por testes automáticos.</li>
            </ul>
          </article>
        </div>
      </section>

      <section aria-labelledby="etapas">
        <h2 id="etapas" className="text-xl font-semibold">Etapas do projeto</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <article className="rounded-xl border-2 border-primary bg-card p-4 shadow-soft">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">Etapa 1 · atual</p>
            <h3 className="mt-1 flex items-center gap-2 text-base font-semibold">
              <Database className="size-4" aria-hidden="true" />
              Dados locais
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              Amostra sintética embutida no aplicativo, motor de respostas por regras, painel e histórico no navegador.
            </p>
          </article>
          <article className="rounded-xl border border-dashed bg-card p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Etapa 2 · planejada, não implementada</p>
            <h3 className="mt-1 flex items-center gap-2 text-base font-semibold">
              <Server className="size-4" aria-hidden="true" />
              Integração em servidor
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              Um servidor consultaria um provedor de dados financeiros e entregaria as informações no mesmo formato desta
              amostra. As chaves ficariam protegidas no servidor.
            </p>
          </article>
        </div>
      </section>

      <section aria-labelledby="mcp" className="rounded-xl border bg-card p-5 shadow-soft">
        <h2 id="mcp" className="flex items-center gap-2 text-xl font-semibold">
          <Lock className="size-5 text-primary" aria-hidden="true" />
          MCP, Pluggy e Plaid
        </h2>
        <div className="mt-3">
          <McpExplainer />
        </div>
      </section>

      <section aria-labelledby="limites">
        <h2 id="limites" className="text-xl font-semibold">Limitações conhecidas</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
          <li>O assistente entende perguntas por palavras-chave em português; frases muito livres podem não ser reconhecidas.</li>
          <li>Os saldos são valores fixos da amostra e não são recalculados a partir das transações.</li>
          <li>Não há cadastro, login nem sincronização entre aparelhos. Limpar os dados do navegador apaga o histórico.</li>
          <li>Nenhuma informação aqui é aconselhamento financeiro.</li>
        </ul>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/" className="inline-flex items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
            Abrir o assistente
          </Link>
          <Link to="/contas" className="inline-flex items-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
            Ver contas e transações
          </Link>
        </div>
      </section>
    </div>
  );
}