# Accord360

The pnpm and Cargo workspaces share a product catalog.

- `apps/accord360-web` renders the landing page with TanStack Start, React, Tailwind CSS and the shadcn components from `@accord360/ui`. Nitro serves the production build.
- `apps/accord360-api` runs an Axum HTTP service. `GET /health` returns `ok` and `GET /v1/catalog` returns the public catalog.
- `packages/catalog/products.json` supplies both builds. The web app imports the catalog directly, so rendering does not depend on API availability. Rebuild both images after changing the file.

## Run with Docker

From the repository root, run `docker compose up --build -d`. Open [Accord360](http://localhost:3000) or [the catalog](http://localhost:3001/v1/catalog). Set WEB_PORT and API_PORT to override the loopback ports. Run `docker compose down` to stop both services.

## Local development

Use Node 24, pnpm 10.33.0 and stable Rust. Run `pnpm install --frozen-lockfile` and `pnpm dev` for the web app. In a separate terminal with DATABASE_URL set to a local PostgreSQL database, run `cargo run --locked -p accord360-api`. Stop Compose first if it occupies the same ports.

Run `pnpm build`, `pnpm typecheck`, and `cargo test --locked` to verify changes.

## Shared UI and contact

The web app installs `@accord360/ui` directly from GitHub Packages. Configure read access to the package in your user `~/.npmrc`. Compose mounts this file only during the dependency install as a BuildKit secret. The web build uses the repository’s `assets` folder for the official logos, favicon and web manifest.

The [contact page](http://localhost:3000/contact) forwards JSON to Axum at POST /v1/contact. PostgreSQL stores submissions in the inquiries table on the contacts volume. Compose credentials are for local development only. The form does not send emails. Before public deployment, configure private credentials, abuse protection and a retention policy.

## Product interest

Open /interest or /interest?product=Agent360. Registration requires explicit consent and a selection. Each submission adds products, preserving previous signups. The unique key is the product and normalized email. General contact inquiries are never added automatically.

Run `scripts/export-interest Agent360` from the repository root with Compose running. Replace Agent360 with Auth360 or Relay360 for the other lists. The command prints the path to a private CSV in the ignored exports directory. Import email as text and handle the file as personal data. There is no public list endpoint.

Registration records consent, language and time. No email is sent or ownership verified. Before sending campaigns, verify addresses and implement unsubscribe and suppression handling.
