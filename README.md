# Nashugo AI — DIO

[![CI — testes e build](https://github.com/hugo-p-ramalho/dio-nashugo-ai-open-finance/actions/workflows/ci.yml/badge.svg)](https://github.com/hugo-p-ramalho/dio-nashugo-ai-open-finance/actions/workflows/ci.yml)

**Aplicação no Lovable:** https://nashugo-ai-dio.lovable.app/ (publicação e navegação verificadas em 18/12/2026; veja [validação manual](docs/validacao-publica.md)).

Banco educativo de demonstração para o desafio final da DIO (MVP, etapa 1). Tem um assistente por chat, um painel financeiro, a página de contas e transações e uma página de arquitetura. Toda a interface está em PT-BR.

> **Demonstração — dados fictícios, sem conexão bancária.**

## O que é sintético

Tudo o que o aplicativo mostra vem de uma amostra local sintética em `src/lib/bank/data.ts`:

- 3 contas fictícias (corrente, poupança e cartão de crédito), com saldos fixos.
- 34 transações fictícias de 01/10/2026 a 15/12/2026, com estabelecimentos inventados.
- A data de referência 15/12/2026, usada no lugar da data de hoje.
- A **taxa demonstrativa de R$ 5,00 por US$ 1,00** (`DEMO_BRL_PER_USD` em `src/lib/bank/money.ts`). Ela é fixa e fictícia: não é cotação real e não vem de nenhum serviço de câmbio.

## Integrações e evidências MCP

**O aplicativo publicado segue sem conexão externa**: não há conexão bancária, provedor de câmbio, LLM ou backend de dados. A amostra é sintética, não foi coletada da Plaid.

A validação MCP é separada da aplicação. Em 17/12/2026, a conexão oficial **Pluggy Docs MCP** foi inicializada, 36 ferramentas foram descobertas e cinco consultas de referência obtiveram resultados. O servidor **Plaid MCP** oficial 0.1.1 também iniciou em STDIO e apresentou quatro ferramentas, com `plaid-python==47.0.0` fixado para compatibilidade. Em 18/12/2026, a consulta autenticada à Plaid Sandbox **foi executada com sucesso**: Item criado via MCP, 14 contas, 14 registros de saldo e 48 transações fictícias recuperadas entre 19/09 e 18/12/2026; 33 despesas elegíveis. A evidência foi sanitizada e registrada no [relatório JSON](docs/plaid-sandbox-evidence.json) e na [execução do GitHub Actions](https://github.com/hugo-p-ramalho/dio-nashugo-ai-open-finance/actions/runs/50304788242).

Veja [instruções e evidências reproduzíveis](docs/mcp.md). A OpenSpec da etapa 1 exige uma amostra local; conexão bancária no produto não pertence a esta etapa. A experiência remota Sandbox é um laboratório separado, validado com sucesso. Os resultados não alimentam a interface pública.

## Cenário e exemplos de respostas

Um usuário quer saber quanto pode gastar, entender a dívida do cartão e identificar hábitos de consumo. O chat responde a partir da amostra local e informa o período e a origem dos dados. Exemplos verificados: “Quanto tenho disponível?” → R$ 15.000,00 (US$ 3.000,00); “Qual a dívida do cartão?” → R$ 2.050,00 (US$ 410,00); “Mostre três padrões” → categoria de maior gasto, recorrências em três meses e comparação mensal. A [evidência da interface](docs/validacao-publica.md) registra os exemplos; não são dados de bancos reais.

## Especificação e decisões

- [OpenSpec original e ajustes](docs/openspec.md).
- [Prompts efetivamente enviados no Lovable](docs/prompts-lovable.md).
- [Configuração MCP, evidências e laboratório Sandbox](docs/mcp.md).
- [QA automatizada da demo pública](https://github.com/hugo-p-ramalho/dio-nashugo-ai-open-finance/actions/workflows/public-qa.yml) (resultado deve ser consultado na execução).

## Moeda

- Os dados ficam em dólares (USD), no formato inspirado no Plaid, e não são alterados.
- A exibição padrão é em reais (BRL). O seletor **R$ / US$** no topo alterna a exibição e a preferência fica salva no navegador.
- A conversão acontece só no último passo (`formatMoney`), multiplicando centavos inteiros pela taxa inteira. Assim, qualquer total em reais é exatamente 5 vezes o total em dólares.
- Em reais, os cartões de conta e a tabela de transações mostram também o valor original em USD, e cada resposta do chat informa a taxa usada.

## Regras de cálculo

- Valores em centavos inteiros.
- Convenção do Plaid: saída positiva, entrada negativa; cartão tratado como dívida.
- Limite e dívida do cartão nunca contam como saldo disponível.
- Transferências e pagamentos de fatura ficam fora dos gastos.
- Pendentes e pagos são informados separadamente.
- O chat é determinístico (regras fixas). Fora da cobertura da amostra, ele declara a limitação em vez de estimar.

## Estrutura

- `src/lib/bank/` — dados, tipos, cálculos, períodos, moeda e motor de respostas do chat.
- `src/lib/currency.tsx` — preferência de moeda de exibição.
- `src/lib/chat-history.ts` — histórico de conversas no navegador (sem segredos).
- `src/components/` — cabeçalho, chat e painel.
- `src/routes/` — páginas `/`, `/contas` e `/sobre`.
- `src/test/bank.test.ts` — testes dos cálculos, da moeda e das respostas.

## Desenvolvimento

```sh
bun install
bun run dev      # servidor local
bun run test     # testes automáticos
bun run build    # build de produção
```

Feito com TanStack Start, React, TypeScript, Tailwind CSS, shadcn/ui e Recharts.

## Validação do código exportado

Em 18/12/2026, a versão do repositório foi ajustada para que o gráfico por categoria inclua somente gastos pagos, conforme a OpenSpec. O Lovable também implementou o ajuste e aprovou testes/build; republicado em 18/12/2026. A [QA final](https://github.com/hugo-p-ramalho/dio-nashugo-ai-open-finance/actions/runs/50302623956) passou em desktop e celular, incluindo o título e gráfico de categorias exclusivamente pagas.

O código do MVP foi transferido do projeto Lovable para este repositório. Os testes e a compilação são executados automaticamente no [GitHub Actions](https://github.com/hugo-p-ramalho/dio-nashugo-ai-open-finance/actions/workflows/ci.yml), com `bun install --frozen-lockfile`, `bun run test` e `bun run build`. A primeira execução, em 17/12/2026, concluiu **22 testes aprovados em 2 arquivos** e **build bem-sucedido**. Em 18/12/2026, a [execução mais recente](https://github.com/hugo-p-ramalho/dio-nashugo-ai-open-finance/actions/runs/50302624039) aprovou **25 testes** e o build. A [QA da demo](https://github.com/hugo-p-ramalho/dio-nashugo-ai-open-finance/actions/runs/50302623956) passou em desktop (1366 × 900) e celular (390 × 844), com artefato de seis capturas. Isso valida a lógica testada e a compilação. A [validação manual](docs/validacao-publica.md) confirmou abertura, chat, filtros, rotas e seletor de moeda. Adicionalmente, quatro testes Python offline do script de análise Sandbox foram aprovados (`uv run --with 'mcp==1.29.0' python -m unittest discover -s scripts -p 'test_*.py'`).

## Entrega na DIO

Veja [docs/entrega-dio.md](docs/entrega-dio.md) para checklist de evidências, critérios verificados e descrição para submissão. A conexão documental MCP Pluggy e a coleta autenticada Plaid Sandbox foram comprovadas. Não declarar integração bancária ou origem Plaid dos dados da interface.
