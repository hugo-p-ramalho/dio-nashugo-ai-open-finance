import { DATA_SOURCE } from "@/lib/bank/data";

export function McpExplainer() {
  return (
    <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
      <p>
        <strong className="text-foreground">Nada está conectado nesta demonstração.</strong> Todos os números vêm de
        uma {DATA_SOURCE} guardada dentro do próprio aplicativo.
      </p>
      <ul className="list-disc space-y-2 pl-5">
        <li>
          <strong className="text-foreground">MCP (Model Context Protocol)</strong> é um padrão aberto para que um
          assistente consulte ferramentas e dados externos por meio de um servidor, com permissões definidas.
        </li>
        <li>
          <strong className="text-foreground">Pluggy</strong> é um agregador de Open Finance do Brasil e{" "}
          <strong className="text-foreground">Plaid</strong> atua na América do Norte e Europa. Ambos entregam contas e
          transações por API, mediante consentimento do titular.
        </li>
        <li>
          Em uma etapa futura, um servidor com segredos protegidos poderia consultar um desses provedores e devolver os
          dados no mesmo formato usado aqui. As chaves nunca ficariam no navegador.
        </li>
      </ul>
      <p>Até lá, não há credenciais, contas reais nem chamadas a serviços externos.</p>
    </div>
  );
}