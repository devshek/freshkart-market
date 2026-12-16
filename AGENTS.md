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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## FreshKart architecture

- Pages use TanStack Start file routes; reusable customer, admin and staff presentation lives in `src/components/` so route modules stay thin.
- All shopping and staff data goes through `shopServices` in `src/lib/shop.ts`; domain types and pricing rules stay in `src/lib/shop-domain.ts`.
- `src/lib/services/mock.ts` is an explicit localStorage demo adapter. `rest.ts` is provisional until the Flask API contract is supplied; never add Cloud or a substitute backend.
- Admin pages sit under the client-only `_admin` demo gate. These credentials and gates are demonstrations, never production authorization.
- Keep filters and sorting in typed URL search state, and preserve the forest-green/lime tokens in `src/styles.css`.
- `roadmap.md` is the current handoff list. Incomplete routes must say so plainly rather than presenting non-working controls.
