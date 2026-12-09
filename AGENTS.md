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

## Notatnik decisions

- PDFs live in private bucket `notes-pdf` (workspace blocks public buckets); reads use signed URLs, anon SELECT policy on storage.objects allows that.
- Single admin via `user_roles` + `has_role`; first admin created once through `/setup` server fn (service role, refuses if an admin exists). Public sign-up is disabled.
- Uploads use XHR to Storage REST for progress events; supabase-js has none.
- PDF viewer uses react-pdf, lazy-loaded behind ClientOnly (browser-only).
- Only `/admin` carries a manifest-only admin PWA; there is no site-wide manifest or service worker.
- Admin passkeys use SimpleWebAuthn with server-verified, single-use database challenges; a verified assertion exchanges for a one-time Supabase magic-link token hash.
- Load WebAuthn libraries only on demand and call `installReflectMetadata()` before the server entry; otherwise the Worker bundle initializes X.509 before its required polyfill.
- Public visit counts live in `site_stats`; the browser records one visit per tab session through `recordSiteVisit`.
