# Entrega DIO — Nashugo AI

Data: 18/12/2026 (Brasília).

## Escopo verificável

- Aplicação Lovable publicada: https://nashugo-ai-dio.lovable.app/.
- Código exportado para o GitHub público: React, TypeScript, TanStack Start, Tailwind e Recharts.
- Chat determinístico PT-BR, dashboard, contas e transações, gráficos, filtros, histórico e página de arquitetura.
- Amostra local sintética: três contas, 34 transações, valores originais em USD; BRL padrão, taxa ilustrativa fixa de R$ 5/US$, seletor de moeda.
- CI: [25 testes e build aprovados](https://github.com/hugo-p-ramalho/dio-nashugo-ai-open-finance/actions/runs/50302230914).
- Quatro testes Python offline do cálculo de padrões Sandbox aprovados.
- [Teste manual da aplicação pública](validacao-publica.md): abertura, chat, três padrões, filtros, rotas e conversão de moeda.
- [MCP Pluggy e Plaid: reprodução e evidências](mcp.md).
- [Evidência de consultas MCP Pluggy](pluggy-mcp-evidence.json).
- [Evidência do probe STDIO Plaid](plaid-mcp-local-probe.json).

## Critérios de aceite

O enunciado informado no planejamento inicial pedia: app de chat em português, Pluggy Docs MCP sem chave, Plaid Sandbox via MCP STDIO, criação de Item e consulta de contas/saldos/transações, três padrões, Lovable, GitHub público, descrição e evidências, dados fictícios e chaves protegidas.

- [x] Chat PT-BR, painel e app publicado.
- [x] GitHub público, README e documentação.
- [x] [OpenSpec original e decisões](openspec.md), [prompts enviados](prompts-lovable.md), exemplos e fontes no README.
- [x] Melhoria: seletor de BRL/USD com taxa demonstrativa explícita.
- [x] Validação de cálculos, testes e compilação.
- [x] Pluggy Docs MCP: inicialização, descoberta e cinco consultas de documentação.
- [x] Plaid STDIO: servidor oficial inicializado; ferramenta de criação de token descoberta.
- [x] Três padrões demonstrados na amostra sintética local, com evidências textuais e visuais.
- [ ] Executar `scripts/plaid_sandbox.py --run` com credenciais Sandbox legítimas: criar Item via MCP, recuperar contas, saldos, transações paginadas e três padrões reais de teste. As credenciais não estavam disponíveis.
- [ ] Registrar evidência sanitizada da execução real do laboratório Sandbox. Use [workflow manual](https://github.com/hugo-p-ramalho/dio-nashugo-ai-open-finance/actions/workflows/plaid-sandbox.yml).
- [x] A amostra local do app atende ao escopo da OpenSpec etapa 1 (fixture tipada em TypeScript, em vez de JSON). O app não precisa consumir o resultado do laboratório nesta etapa; não alegar que consome.
- [x] Capturas da interface pública: chat, contas, dashboard e gráficos.
- [ ] Confirmar republicação do ajuste do gráfico: código atualizado no GitHub e no Lovable; testes e build aprovados, republicação solicitada.
- [x] [QA desktop/celular passou](https://github.com/hugo-p-ramalho/dio-nashugo-ai-open-finance/actions/runs/50302230848): chat, teclado, pergunta desconhecida, vazio, padrões, histórico, tema, painel, moeda, filtros, rotas e largura; seis capturas de evidência no artifact. Correção do gráfico será verificada na QA posterior à publicação.

## Segurança

Não versionar chaves, tokens, identificadores de contas ou transações, informações bancárias privadas ou prints contendo segredos. Nenhuma operação financeira real: o script de coleta restringe-se ao host oficial Sandbox.

## Descrição da versão atualmente publicada

Nashugo AI — DIO é um assistente financeiro educacional em português com dashboard, análise de transações, padrões de consumo e alternância BRL/USD. Desenvolvido inicialmente no Lovable com dados fictícios locais e testes automatizados. Foram realizadas consultas ao MCP documental da Pluggy e inicialização do MCP oficial Plaid em STDIO; a coleta Auth/Sandbox permanece pendente. O app atual não lê contas bancárias nem resultados da Plaid. A taxa usada não é uma cotação ao vivo.

Repositório: https://github.com/hugo-p-ramalho/dio-nashugo-ai-open-finance

Demo: https://nashugo-ai-dio.lovable.app/
