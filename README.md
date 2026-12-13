# Accord360

The pnpm and Cargo workspaces share a product catalog.

- `apps/accord360-web` renders the landing page with TanStack Start, React, Tailwind CSS and the shadcn components from `@accord360/ui`. Nitro serves the production build.
- `apps/accord360-api` runs an Axum HTTP service. `GET /health` returns `ok` and `GET /v1/catalog` returns the public catalog.
- `packages/catalog/products.json` supplies both builds. The web app imports the catalog directly, so rendering does not depend on API availability. Rebuild both images after changing the file.

## Run with Docker

From the repository root, run `docker compose up --build -d`. Open [Accord360](http://localhost:3000) or [the catalog](http://localhost:3001/v1/catalog). Set WEB_PORT and API_PORT to override the loopback ports. Run `docker compose down` to stop both services.

## Local email testing

Run `scripts/setup-local-mail` with the local `relay360-api:latest` image available. To build that image from a sibling checkout, use `docker build -f ../relay360/apps/api/Dockerfile -t relay360-api:latest ../relay360`. Setup creates an ignored .env with a random local key and selects docker-compose.mail.yml alongside the base file. Subsequent Compose starts reuse the configuration. Keep the key with the local Relay360 database.

Submit either form with an example.test address and open [Mailpit](http://127.0.0.1:8025). Relay360 dispatches SMTP only to Mailpit on a private Docker network. The local inbox captures all recipients, including team notifications and pending jobs. No public email is sent. Mailpit messages are ephemeral. Use `docker compose down` to stop the stack and preserve database volumes.

## Local development

Use Node 24, pnpm 10.33.0 and stable Rust. Run `pnpm install --frozen-lockfile` and `pnpm dev` for the web app. In a separate terminal with DATABASE_URL set to a local PostgreSQL database, run `cargo run --locked -p accord360-api`. Stop Compose first if it occupies the same ports.

Run `pnpm build`, `pnpm typecheck`, and `cargo test --locked` to verify changes.

## Shared UI and contact

The web app uses `@accord360/ui@0.7.0` from GitHub Packages for the shared header, theme, typography and motion. Configure package read access in your user npm configuration before installing. Compose passes that configuration to BuildKit as the `npmrc` secret. Keep credentials out of the repository. The web build uses the repository’s `brand/accord360` folder for official artwork.

The [contact page](http://localhost:3000/contact) forwards JSON to Axum at POST /v1/contact. PostgreSQL stores submissions in the inquiries table on the contacts volume. Compose credentials are for local development only. Each saved inquiry queues a receipt and an admin@accord360cloud.com notification in the same transaction. Before public deployment, configure private credentials, abuse protection and a retention policy.

## Product interest

Open /interest or /interest?product=Agent360. Registration requires explicit consent and a selection. Each submission adds products, preserving previous signups. The unique key is the product and normalized email. General contact inquiries are never added automatically.

Run `scripts/export-interest Agent360` from the repository root with Compose running. Replace Agent360 with Auth360 or Relay360 for the other lists. The command prints the path to a private CSV in the ignored exports directory. Import email as text and handle the file as personal data. There is no public list endpoint.

Registration records consent, language and time. Each submission with new products queues one confirmation. This does not verify address ownership. Before sending campaigns, verify addresses and implement unsubscribe and suppression handling.

## Production and Relay360

The private infrastructure repository owns production deployment under `k8s/argocd/workloads/accord360`. Build both images from the same reviewed commit when the catalog changes. Use immutable image references and verify availability on every eligible node before promotion. Preserve the existing database Secret and contacts volume. Keep local production manifests and private exports out of source control.

Both forms queue transactional confirmations in the selected language. Contact requests also notify the team. Contact confirmations omit the submitted name and free text. Existing contact clients default to English.

With neither a sender nor a key file configured, the API only queues mail. Before enabling delivery, verify the team inbox and sender, restrict submission rates, review pending jobs, and allow the API to reach the private Relay360 HTTPS endpoint. For Kubernetes, provision the optional accord360-relay360 Secret in the accord360 namespace with sender_id and service_key entries for Accord360, then restart the API pods. The manifest sets RELAY360_ENDPOINT and reads the key from /var/run/relay360/service_key. Confirm private DNS, network access and Relay360 sender authorization independently of Auth360. For other deployments set RELAY360_ENDPOINT, RELAY360_SENDER_ID and RELAY360_SERVICE_KEY_FILE to the HTTPS origin, sender ID and read-only key path respectively. Local Compose should remain disconnected from production mail. Use a separate database for tests.

The worker submits to /v1/messages using a stable per-job idempotency key. Accepted jobs are deleted after a queued receipt. Inspect counts with SELECT attempts, count(*) FROM mail_queue GROUP BY attempts. Jobs stop after 24 attempts and need operator review. Queue acceptance does not prove inbox delivery. Restrict access to the database and backups because pending jobs include personal data.
