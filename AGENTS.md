<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules (Nashugo AI)

- All financial figures (chat, cards, charts, tables) derive from `src/lib/bank/` only; never hard-code amounts in UI. Why: one dataset keeps every screen consistent.
- Money math uses integer cents (`toCents`), spending excludes `kind: "transfer"`, pending and posted are reported separately, credit limit/debt never counts as available cash. Why: user's calculation rules.
- The chat engine (`src/lib/bank/chat-engine.ts`) is deterministic and rule-based; unknown questions return a limitation message, never an estimate. Every new rule gets a case in `src/test/bank.test.ts`.
- Stage 1 has no backend and no provider calls. A future provider integration (Pluggy/Plaid/MCP) must run server-side with secrets, returning the same `Account`/`Transaction` shape. Why: DIO guide stage 2.
- All UI copy is PT-BR; the demo banner in `src/components/app-shell.tsx` stays on every page.
- The dataset stays in USD; display currency is applied last via `formatMoney`/`useCurrency().money` (`src/lib/currency.tsx`), with the demo rate constant in `src/lib/bank/money.ts`. All analytics take and return USD cents. Why: one conversion point keeps BRL and USD views consistent.