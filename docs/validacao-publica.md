# Validação manual da aplicação pública

**Data:** 17/12/2026 (horário de Brasília).  
**URL verificada:** <https://nashugo-ai-dio.lovable.app/>.  
**Origem dos valores:** amostra local sintética; não são dados da Pluggy ou da Plaid Sandbox.

| Caso executado no navegador | Resultado observado |
|---|---|
| Abrir URL e dashboard | Carregou; saldo disponível R$ 15.000,00, saldo atual R$ 16.000,00. |
| Chat: Qual é o meu saldo? | Resposta consistente com dashboard; cartão tratado separadamente (dívida R$ 2.050,00). |
| Alternar moeda para USD | Saldo disponível US$ 3.000,00; saldo atual US$ 3.200,00; dívida US$ 410,00. |
| Chat: Gastos por categoria (USD) | Total US$ 1.296,24; pagos US$ 1.196,24; pendentes US$ 100,00. |
| Retornar a BRL | Painel restaurado para R$; taxa fictícia de R$ 5/US$ explicitada. |
| Abrir Contas e transações | 3 contas e 34 transações; totais e lista carregados. |
| Buscar “Mercado Bom Preço” | Resultado filtrado: 3 transações, R$ 1.055,75 pagas e R$ 467,50 pendentes, R$ 0,00 em entradas. |
| Abrir Sobre e arquitetura | Página carregada; indica ausência de conexão com bancos, MCP e LLM. |
| Voltar ao assistente | Interface e histórico local preservados. |
| Chat: Mostre três padrões | Resposta reproduzida a seguir. |

## Três padrões da amostra local

Pergunta executada na aplicação: **Mostre três padrões**

| Padrão | Resultado exibido |
|---|---|
| Categoria líder | Moradia: R$ 4.570,50 de R$ 6.481,20 em dezembro (até 15/12), equivalente a 70,5%. |
| Recorrência | Aluguel, Mercado Bom Preço e StreamFlix Demo aparecem nos três meses; últimas despesas: R$ 4.250,00, R$ 467,50 e R$ 79,95. |
| Comparação mensal | Dezembro até dia 15: R$ 6.481,20, R$ 950,25 acima de novembro (R$ 5.530,95); dezembro ainda não terminou. |

A aplicação explicitou que a amostra é fictícia, a taxa de conversão não é uma cotação real e as observações não são recomendações financeiras. Esta é evidência textual coletada por navegação e interação efetiva na URL pública, não uma prova de conexão bancária. Validação mobile específica ainda não foi realizada nesta rodada.

## Capturas da URL pública

### Chat — três padrões

![Chat demonstrativo com três padrões de gastos](evidencias/nashugo-chat-padroes.jpg)

### Contas e transações

![Contas e transações fictícias](evidencias/nashugo-contas-transacoes.jpg)

### Dashboard — gráficos

![Gráficos da amostra e padrões de gastos](evidencias/nashugo-dashboard-gastos.jpg)
