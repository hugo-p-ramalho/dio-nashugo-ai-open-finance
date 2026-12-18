# Evidências e reprodução MCP

## Pluggy: documentação pública, verificada

A conexão Streamable HTTP foi executada em 17/12/2026 (Brasília): inicialização JSON-RPC, listagem de 36 ferramentas e 5 consultas à ferramenta de referência da API. As consultas não criaram itens nem acessaram contas bancárias. Veja [registro JSON](pluggy-mcp-evidence.json).

| Pesquisa | Resultado do MCP |
|---|---|
| Como criar a conexão (Item)? | Operação items-create, POST /items. |
| Como recuperar contas? | accounts-list, GET /accounts, com itemId e paginação. |
| Como consultar saldo? | account-balance-get, GET /accounts/{id}/balance. |
| Como listar transações? | transactions-list, GET /transactions, marcado como obsoleto. O servidor indicou transactions-list-by-cursor, GET /v2/transactions, com cursor after. |

A configuração não usa chave. Como reproduzir (Python 3.12 e curl):

```sh
python scripts/pluggy_probe.py
```

Documentação oficial: <https://docs.pluggy.ai/pt/docs/developer-tools/mcp>.

## Plaid: servidor oficial STDIO e Sandbox remoto verificados

O servidor mcp-server-plaid 0.1.1 foi instalado e inicializado com êxito. Sua ferramenta get_sandbox_access_token, entre outras três, foi descoberta por uma sessão MCP local (registro [aqui](plaid-mcp-local-probe.json)). A versão plaid-python 48.2.0 introduziu uma incompatibilidade observada com o import plaid.api; a versão 47.0.0 foi fixada e testada.

O probe local, sozinho, não demonstra autenticação nem leitura remota. Em 18/12/2026, o proprietário configurou as credenciais Sandbox nos segredos protegidos do GitHub Actions e a execução autenticada foi concluída com sucesso. O relatório sanitizado foi extraído do artifact da execução e revisado antes de ser versionado.

Reproduzir o teste local:

```sh
uv run --with 'mcp==1.29.0' python scripts/plaid_sandbox.py --probe
```

Após obter as credenciais exclusivamente do ambiente Sandbox no [Dashboard Plaid](https://dashboard.plaid.com/), executar:

```sh
uv run --with 'mcp==1.29.0' python scripts/plaid_sandbox.py --run
```

O script solicita valores via prompt oculto ou aceita as variáveis de ambiente PLAID_CLIENT_ID e PLAID_SECRET. O modo --run significa aceitar a fixture padrão fictícia e não cadastrar webhook nem dados personalizados. Não inserir segredos na linha de comando, código ou histórico Git. Somente Sandbox; o host de produção é proibido pelo script.

O servidor MCP oficial cria o Item de teste e devolve o access token através de get_sandbox_access_token. Como ele não expõe ferramentas diretas de listagem de contas/transações, o cliente usa o token apenas no processo para consultar as APIs Sandbox /accounts/get, /accounts/balance/get e /transactions/get (90 dias, paginação), exclui transferências conhecidas e pagamentos de cartão dos cálculos e gera três tabelas agregadas de gastos. O relatório não imprime os tokens nem identificadores das contas e transações. **A sequência remota foi executada e aprovada** em 18/12/2026, às 10h30 (Brasília). Consulte o [relatório JSON verificado](plaid-sandbox-evidence.json) e a [execução aprovada](https://github.com/hugo-p-ramalho/dio-nashugo-ai-open-finance/actions/runs/50304788242).

### Resultados observados — dados fictícios do Sandbox

| Verificação | Resultado |
|---|---|
| Item criado | `get_sandbox_access_token` via MCP STDIO |
| Contas e saldos | 14 contas; 14 registros de saldo |
| Transações | 48, de 19/09/2026 a 18/12/2026 |
| Despesas elegíveis | 33, total US$ 12.823,38 |
| Padrão 1 — categoria de maior gasto | Loan payments: US$ 6.235,50, 3 registros |
| Padrão 2 — comerciante identificado mais frequente | Uber: 6 registros, US$ 35,19 (12 despesas sem comerciante identificado) |
| Padrão 3 — dias de maior gasto | 20/09, 20/10 e 19/11: US$ 3.078,50 em cada dia |

Todos os valores acima são dados de teste, não dinheiro ou movimentações reais. Não há identificadores de conta, transação, Item nem tokens no relatório.

Fonte: <https://github.com/plaid/ai-coding-toolkit/tree/main/sandbox>, <https://plaid.com/docs/sandbox/> e <https://plaid.com/docs/api/products/transactions/>.

## Relação com o produto

A versão pública do Lovable continua usando fixture sintética local; as evidências MCP são separadas. Nenhuma consulta real da Plaid é atribuída ao app. A OpenSpec da etapa 1 prevê a fixture local; não é necessário mudar sua origem para comprovar o laboratório separado. Qualquer integração futura deve ser descrita somente depois de realmente implementada e testada.

## Alternativa: execução manual protegida no GitHub Actions

1. Obter apenas as credenciais Sandbox no Dashboard Plaid. Não usar chaves de produção.
2. Revisar [o workflow](../.github/workflows/plaid-sandbox.yml) e cadastrar os dois segredos `PLAID_CLIENT_ID` e `PLAID_SECRET` em [Settings → Secrets and variables → Actions](https://github.com/hugo-p-ramalho/dio-nashugo-ai-open-finance/settings/secrets/actions). Nunca incluí-los em mensagens, código ou arquivos públicos.
3. Abrir [Evidência Plaid Sandbox (manual)](https://github.com/hugo-p-ramalho/dio-nashugo-ai-open-finance/actions/workflows/plaid-sandbox.yml), escolher **Run workflow** na branch main. O relatório sanitizado será disponibilizado como artifact caso a execução passe. Seu conteúdo deve ser revisado antes de adicionar evidência ao repositório público.
4. Remover os segredos depois da validação se não desejar mantê-los no GitHub. A execução não faz transações financeiras reais nem usa credenciais de produção.
