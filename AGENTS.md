# Working on Accord360

Run commands from the repository root. This monorepo uses pnpm for the web app and Cargo for the API. See [README.md](README.md) for setup, ports and the private export workflow.

## Where to make changes

- `apps/accord360-web/src/routes` contains TanStack Start pages and same-origin API handlers. Keep request forwarding in `src/forward.ts` and validation and persistence in Axum. TanStack generates `src/routeTree.gen.ts` during dev or build.
- `apps/accord360-api/src/main.rs` defines the Axum routes and PostgreSQL schema initialization. Account for existing databases when changing the schema. Editing a `CREATE TABLE IF NOT EXISTS` statement alone will leave existing tables unchanged.
- `packages/catalog/products.json` feeds the web build and is embedded in the Rust binary. Rebuild both apps after catalog changes. When adding a product, check the homepage, contact and interest choices, footer, localized copy, API validation, database constraints and `scripts/export-interest`.
- Each app has its own Dockerfile with the repository root as build context. Include new workspace manifests and source directories in the relevant Docker build steps.

## Web conventions

- Use React, Tailwind CSS and the shadcn components from `@accord360/ui`. Install the published package from GitHub Packages. Keep registry credentials in the user npm configuration and use the existing BuildKit secret for Docker builds.
- Use the shared language switcher and theme context. Keep English and Hindi copy in sync, including form errors and accessible labels. Preserve form values when changing language.
- Use `assets/` as the source of official artwork. The web app's `brand.mjs` generates public brand files on dev and build. Keep the transparent favicon and header symbol matched for each theme.
- For visual changes, check desktop and mobile layouts in light and dark modes. Verify keyboard access and check Hindi text for clipping.

## Contact and launch interest

- Keep contact inquiries separate from launch registrations. Require explicit consent and at least one valid product for interest submissions.
- Preserve one registration per normalized email and product. Repeated submissions can add products and must preserve existing registrations.
- Use synthetic addresses under `example.test` for tests. Keep personal data, CSV exports and credentials out of commits and logs. Preserve the Compose database volume when restarting services.

## Verification

Choose checks that cover the changed files.

- **Web** — Use Node 24 and pnpm 10.33.0. Run `pnpm install --frozen-lockfile` for setup, then `pnpm build` and `pnpm typecheck`. Use `pnpm dev` for local iteration.
- **Rust** — Use `cargo add -p accord360-api` for dependencies. Run `cargo fmt --all`, `cargo clippy --workspace --all-targets --locked` and `cargo test --workspace --locked`.
- **Integration** — Run `docker compose config -q`, then `docker compose up -d --build`. Check `docker compose ps`, the web app on port 3000 and API health on port 3001 unless overridden. For signup changes, test product preselection, missing consent, repeat submissions and product-specific persistence.
- **Documentation** — Check referenced paths and commands and run `git diff --cached --check` after staging.
