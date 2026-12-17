# Entrega DIO — Nashugo AI

Data do acompanhamento: 17/12/2026.

## Escopo entregue e verificável

- Aplicação feita inicialmente no Lovable, exportada para este repositório GitHub.
- React + TypeScript + TanStack Start + Tailwind + Recharts.
- Interface PT-BR com chat determinístico, dashboard, contas e transações.
- Dados de demonstração **100% sintéticos**, três contas e 34 transações, com origem USD e visualização inicial BRL.
- Conversão demonstrativa fixa: **US$ 1,00 = R$ 5,00**; seletor BRL/USD e preservação dos valores originais.
- Motor de análise com categorias, filtros de período, cartões, pendentes e transferências.
- [CI no GitHub Actions](https://github.com/hugo-p-ramalho/dio-nashugo-ai-open-finance/actions/workflows/ci.yml): primeira execução teve 22 testes aprovados e build de produção aprovado.
- Aplicação informada como publicada no Lovable: https://nashugo-ai-dio.lovable.app/ — o funcionamento ponta a ponta no endereço precisa ser validado.

## Lacunas para cumprir o desafio completo

- [ ] **MCP Pluggy:** executar efetivamente o endpoint de documentação `https://mcp.pluggy.ai/mcp` (Streamable HTTP), registrar as perguntas de documentação e resultados reproduzíveis com data e evidências.
- [ ] **MCP Plaid:** configurar Sandbox no ambiente de execução aprovado (cliente e segredo somente por variáveis de ambiente), criar Item de teste, consultar contas, saldos e transações via servidor MCP, registrar evidências com segredos e identificadores sensíveis ocultados. A convenção Plaid usa despesa positiva.
- [ ] **Ponte MCP ↔ aplicativo:** ou apresentar, conforme as exigências oficiais, o chat consultando os dados reais de Sandbox por integração segura em backend, ou deixar claro que o MVP responde apenas à amostra local e apresentar testes MCP como evidência separada. **O projeto atual não tem integração com provedores.**
- [ ] Capturas de tela de três padrões de gastos com origem de dados claramente identificada; telas de chat, dashboard e contas.
- [ ] Teste manual na URL pública: abertura, responsividade, rotas, troca de moeda, chat e filtros, sem erros.
- [ ] Conferir os critérios de aceite específicos no enunciado da DIO antes da submissão.

## Controles de segurança

Não enviar ao repositório: Plaid Client ID/secret, credenciais de Pluggy, tokens, IDs reais de contas, extratos pessoais ou dados bancários privados. Nunca incluir prints contendo segredos. Proibir alegações de que o chat se conecta ao Plaid/Pluggy até que essa integração tenha sido implantada e testada.

## Texto preliminar para a submissão (somente após atender às lacunas)

**Nashugo AI — DIO**: demonstração de um assistente financeiro em português com dashboard, análise de transações, identificação de padrões de consumo e alternância entre reais e dólares. Desenvolvido inicialmente com Lovable e evoluído em repositório aberto com CI, testes e build automatizados. Os dados da aplicação são sintéticos; a taxa de câmbio é demonstrativa e não representa cotação ao vivo. O repositório contém instruções e evidências técnicas do desafio, com separação clara entre funcionalidades simuladas e integrações efetivamente verificadas.

Repositório: https://github.com/hugo-p-ramalho/dio-nashugo-ai-open-finance

URL: https://nashugo-ai-dio.lovable.app/
