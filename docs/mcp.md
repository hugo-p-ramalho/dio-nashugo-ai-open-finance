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

## Plaid: servidor oficial STDIO verificado, Sandbox remoto pendente

O servidor mcp-server-plaid 0.1.1 foi instalado e inicializado com êxito. Sua ferramenta get_sandbox_access_token, entre outras três, foi descoberta por uma sessão MCP local (registro [aqui](plaid-mcp-local-probe.json)). A versão plaid-python 48.2.0 introduziu uma incompatibilidade observada com o import plaid.api; a versão 47.0.0 foi fixada e testada.

**Isso não demonstra autenticação, criação de Item ou leitura remota.** O probe local usa placeholders exclusivamente para inicialização/listagem, sem tools/call nem chamadas à API. Nenhuma credencial Sandbox autêntica estava disponível neste ambiente.

Reproduzir o teste local:

```sh
uv run --with 'mcp==1.29.0' python scripts/plaid_sandbox.py --probe
```

Após obter as credenciais exclusivamente do ambiente Sandbox no [Dashboard Plaid](https://dashboard.plaid.com/), executar:

```sh
uv run --with 'mcp==1.29.0' python scripts/plaid_sandbox.py --run
```

O script solicita valores via prompt oculto ou aceita as variáveis de ambiente PLAID_CLIENT_ID e PLAID_SECRET. O modo --run significa aceitar a fixture padrão fictícia e não cadastrar webhook nem dados personalizados. Não inserir segredos na linha de comando, código ou histórico Git. Somente Sandbox; o host de produção é proibido pelo script.

O servidor MCP oficial cria o Item de teste e devolve o access token através de get_sandbox_access_token. Como ele não expõe ferramentas diretas de listagem de contas/transações, o cliente usa o token apenas no processo para consultar as APIs Sandbox /accounts/get, /accounts/balance/get e /transactions/get (90 dias, paginação), exclui transferências conhecidas e pagamentos de cartão dos cálculos e gera três tabelas agregadas de gastos. O relatório não imprime os tokens nem identificadores das contas e transações. **A sequência remota ainda precisa ser efetivamente executada com credenciais Sandbox.**

Fonte: <https://github.com/plaid/ai-coding-toolkit/tree/main/sandbox>, <https://plaid.com/docs/sandbox/> e <https://plaid.com/docs/api/products/transactions/>.

## Relação com o produto

A versão pública do Lovable continua usando fixture sintética local; as evidências MCP são separadas. Nenhuma consulta real da Plaid é atribuída ao app. A OpenSpec da etapa 1 prevê a fixture local; não é necessário mudar sua origem para comprovar o laboratório separado. Qualquer integração futura deve ser descrita somente depois de realmente implementada e testada.

## Alternativa: execução manual protegida no GitHub Actions

1. Obter apenas as credenciais Sandbox no Dashboard Plaid. Não usar chaves de produção.
2. Revisar [o workflow](../.github/workflows/plaid-sandbox.yml) e cadastrar os dois segredos `PLAID_CLIENT_ID` e `PLAID_SECRET` em [Settings → Secrets and variables → Actions](https://github.com/hugo-p-ramalho/dio-nashugo-ai-open-finance/settings/secrets/actions). Nunca incluí-los em mensagens, código ou arquivos públicos.
3. Abrir [Evidência Plaid Sandbox (manual)](https://github.com/hugo-p-ramalho/dio-nashugo-ai-open-finance/actions/workflows/plaid-sandbox.yml), escolher **Run workflow** na branch main. O relatório sanitizado será disponibilizado como artifact caso a execução passe. Seu conteúdo deve ser revisado antes de adicionar evidência ao repositório público.
4. Remover os segredos depois da validação se não desejar mantê-los no GitHub. A execução não faz transações financeiras reais nem usa credenciais de produção.
