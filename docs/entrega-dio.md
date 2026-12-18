# Entrega DIO — Nashugo AI

Data: 18/12/2026 (Brasília).

## Escopo verificável

- Aplicação Lovable publicada: https://nashugo-ai-dio.lovable.app/.
- Código exportado para o GitHub público: React, TypeScript, TanStack Start, Tailwind e Recharts.
- Chat determinístico PT-BR, dashboard, contas e transações, gráficos, filtros, histórico e página de arquitetura.
- Amostra local sintética: três contas, 34 transações, valores originais em USD; BRL padrão, taxa ilustrativa fixa de R$ 5/US$, seletor de moeda.
- CI: [25 testes e build aprovados](https://github.com/hugo-p-ramalho/dio-nashugo-ai-open-finance/actions/runs/50302624039).
- Quatro testes Python offline do cálculo de padrões Sandbox aprovados.
- [Teste manual da aplicação pública](validacao-publica.md): abertura, chat, três padrões, filtros, rotas e conversão de moeda.
- [MCP Pluggy e Plaid: reprodução e evidências](mcp.md).
- [Evidência de consultas MCP Pluggy](pluggy-mcp-evidence.json).
- [Evidência do probe STDIO Plaid](plaid-mcp-local-probe.json).
- [Evidência da coleta Plaid Sandbox autenticada](plaid-sandbox-evidence.json) e [execução aprovada](https://github.com/hugo-p-ramalho/dio-nashugo-ai-open-finance/actions/runs/50304788242): 14 contas e saldos, 48 transações fictícias, 33 despesas elegíveis e três padrões agregados.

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
- [x] Executar `scripts/plaid_sandbox.py --run` com credenciais Sandbox legítimas: Item via MCP, contas, saldos, transações com paginação e três padrões de teste. Execução aprovada em 18/12/2026.
- [x] Registrar [evidência sanitizada](plaid-sandbox-evidence.json) da execução do laboratório Sandbox. [Workflow manual](https://github.com/hugo-p-ramalho/dio-nashugo-ai-open-finance/actions/workflows/plaid-sandbox.yml) disponível para reprodução.
- [x] A amostra local do app atende ao escopo da OpenSpec etapa 1 (fixture tipada em TypeScript, em vez de JSON). O app não precisa consumir o resultado do laboratório nesta etapa; não alegar que consome.
- [x] Capturas da interface pública: chat, contas, dashboard e gráficos.
- [x] Ajuste do gráfico de despesas confirmadas republicado e verificado na URL ao vivo em desktop e celular.
- [x] [QA desktop/celular passou](https://github.com/hugo-p-ramalho/dio-nashugo-ai-open-finance/actions/runs/50302623956): chat, teclado, pergunta desconhecida, vazio, padrões, histórico, tema, painel, moeda, filtros, rotas e largura; seis capturas de evidência no artifact. Correção do gráfico também verificada na QA final.

**Resultado:** todos os critérios recuperados do enunciado e da OpenSpec acima foram atendidos e possuem evidências. O enunciado integral oficial não foi disponibilizado para conferência independente. A coleta foi no Sandbox, não em bancos reais; o produto publicado permanece no escopo local da etapa 1.

## Segurança

Não versionar chaves, tokens, identificadores de contas ou transações, informações bancárias privadas ou prints contendo segredos. Nenhuma operação financeira real: o script de coleta restringe-se ao host oficial Sandbox.

## Descrição da versão atualmente publicada

Nashugo AI — DIO é um assistente financeiro educacional em português com dashboard, análise de transações, padrões de consumo e alternância BRL/USD. Desenvolvido inicialmente no Lovable com dados fictícios locais e testes automatizados. Foram realizadas consultas ao MCP documental da Pluggy e coleta autenticada Plaid Sandbox com Item criado via MCP STDIO, 14 contas/saldos, 48 transações fictícias e três padrões calculados. O app atual não lê contas bancárias nem resultados da Plaid. A taxa usada não é uma cotação ao vivo.

Repositório: https://github.com/hugo-p-ramalho/dio-nashugo-ai-open-finance

Demo: https://nashugo-ai-dio.lovable.app/
