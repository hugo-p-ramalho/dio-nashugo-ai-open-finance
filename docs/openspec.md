# Nashugo AI — OpenSpec v0.1

## Objetivo
Criar um web app educacional de consulta financeira em português brasileiro para pessoas que já acompanham suas finanças em um aplicativo pessoal. Chat como interface principal, não landing page.

## Entrega inicial
React, TypeScript, Tailwind, componentes acessíveis. Layout responsivo, tema claro/escuro, navegação lateral com histórico, nova conversa, sugestões clicáveis, campo fixo, Enter envia e Shift+Enter quebra linha. Identidade verde profundo e tons neutros. Mostrar permanentemente: Demonstração — dados fictícios locais, sem conexão bancária ativa. Não solicitar credenciais. Não publicar automaticamente antes da revisão.

## Contrato de dados
Separar serviço de dados, motor de cálculos e interface. Usar fixture JSON local original, identificada como sintética, não como extração Plaid. Data de referência 2026-12-15. Contas: corrente saldo 1100 disponível 1000 USD; poupança saldo 2100 disponível 2000 USD; cartão dívida 410 USD limite 1000 USD. Não somar limite ou dívida ao dinheiro disponível. Campos ausentes: Não informado. Transações com id, account_id, date, name, amount, currency, category, pending e tipo (consumo, renda, transferência). Positivo é saída; negativo é entrada. Usar centavos inteiros para cálculos. Não misturar moedas. Não converter USD em BRL nesta versão.

## Funcionalidades
Listar contas, saldo atual e disponível, dívida e limite; cinco últimas transações; filtros por conta, período e categoria; despesas confirmadas por categoria com gráfico e percentuais; entradas, saídas, transferências e pendências separadas; resumo com período e número de registros. Histórico local sem segredos. Respostas determinísticas por intenção, explicitamente simuladas; perguntas não suportadas recebem sugestões sem inventar valores. Não executar operações de escrita bancária. Tratar ausência de registros e falhas de leitura. Não simular atualização em tempo real.

## Critérios de aceite
Validar desktop e celular, envio por botão e teclado, sugestões, histórico, nova conversa, dados vazios, mensagens desconhecidas, filtros, cálculo de totais e separação de dívida e crédito. Criar testes automatizados para sinais, pendências, transferências, moeda e intervalos inclusivos. Nenhuma chave no código ou navegador.

## Evolução (não implementar agora)
Backend protegido, segredos exclusivamente no servidor, ambiente sandbox.plaid.com, endpoints POST /accounts/get e POST /transactions/get com paginação completa; tratamento de PRODUCT_NOT_READY e falhas de autenticação. Vincular sessões aos dados autorizados. LLM interpreta intenção e explica resultados calculados pelo código. Pluggy MCP é fonte documental; Plaid MCP local prepara Item sandbox; não afirmar que o app está conectado ao MCP sem implementação comprovada.

## Instrução ao Lovable
Primeiro revise esta especificação no modo chat, identifique dúvidas e proponha plano. Depois implemente somente a versão inicial. Liste testes executados e pendências reais.

## Ajuste posterior aprovado
A exibição padrão é BRL, com seleção BRL/USD preservando o valor original em USD, aplicando somente na exibição a taxa demonstrativa fixa de R$ 5,00/US$ 1,00. Nome final: Nashugo AI — DIO. A fixture está implementada em TypeScript tipado, em vez de JSON puro, mantendo campos, origem e separação da lógica.
