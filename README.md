# Tabme Monorepo

This workspace hosts the customer web app, the restaurant console, and the Node/Express API in a single Nx-powered pnpm workspace.

## Prerequisites

- Node.js 18+
- Corepack (`corepack enable pnpm`) so `pnpm` is available
- Docker Desktop (for MongoDB/Mongo Express/Maildev)

## Project layout

```
apps/
  customer/      # Former io.tabme.app CRA
  restaurant/    # Former io.tabme.restaurant CRA
  api/           # Former tabme-service Express API
packages/
  (shared libraries live here)
docker/
  docker-compose.yml, mongo-init.js
```

Each project keeps its original source tree. Nx project descriptors (`apps/*/project.json`) wrap the existing start/build/test scripts so you can run everything through Nx commands.

## Environment variables

1. Copy `.env.example` to `.env` at the repo root for backend defaults.
2. Copy the relevant `.env.example` inside each app (`apps/customer`, `apps/restaurant`, `apps/api`) to `.env.local` (or `.env`) and adjust keys as needed.
3. Secrets such as real Stripe, Razorpay, AWS, and SMTP credentials should be injected via environment files or CI secrets; no secrets live in source anymore.

Important backend flags:

- `FEATURE_S3=false` forces uploads/invoices to stay on disk under `apps/api/.data/uploads`.
- `FEATURE_SMS=false` disables AWS SNS calls and logs payloads instead.
- `LOCAL_UPLOAD_DIR` controls where the API stores files locally and is served through `/static/uploads`.

## Local infrastructure

Start MongoDB + Mongo Express + Maildev:

```sh
pnpm dev:infra
```

Shut it down:

```sh
pnpm dev:infra:down
```

With the infra containers running you can seed a fully functional demo restaurant, menu, QR code, and customer login:

```sh
pnpm seed:demo
```

## Running the apps

Install dependencies once (requires Bit.dev auth for `@bit/folland87.a24ui.button`):

```sh
pnpm install
```

Then start everything in parallel:

```sh
pnpm dev
```

Behind the scenes this runs `nx run-many -t serve --projects customer,restaurant,api` which forwards to each package's original `start` script.

You can run individual targets via:

```sh
nx serve @tabme/customer
nx serve @tabme/restaurant
nx serve @tabme/api
nx build @tabme/customer
```

## Demo logins & shortcuts

Run `pnpm seed:demo` once to create the following ready-to-use accounts and QR data:

| Surface | URL | Email | Password | Notes |
| --- | --- | --- | --- | --- |
| Restaurant console | http://localhost:3002/login | `demo.restaurant@tabme.dev` | `serve-demo` | Loads the dashboard with the "Tabme Demo Bistro" venue. |
| Customer app account | http://localhost:3000/login | `guest@tabme.dev` | `dine-demo` | Useful for testing the legacy login form. |
| Customer menu (no login needed) | http://localhost:3000/m/demo-bistro | — | — | Opens the seeded QR/menu combo; also used as the default experience when the customer app loads with no cookies. |

The QR alias `demo-bistro` is stored alongside the rest of the demo data, so you can also scan it via `curl`:

```sh
curl -X POST http://localhost:4000/api/v1/ds/getqr -H 'Content-Type: application/json' -d '{"alias":"demo-bistro"}'
```

## Static uploads when offline

All S3 interactions go through `apps/api/utils/storage.js`. With `FEATURE_S3=false` the API writes assets to disk and exposes them under `http://localhost:4000/static/uploads/...`. Switch the flag to `true` (and set valid AWS creds) if you want to push to a real bucket again.

## Linting & formatting

Nx is wired with placeholder lint targets today. Once you decide on a lint setup (ESLint/Prettier configs), update the `lint` entries inside each `apps/*/project.json`.

## Known install issue

Both front-ends depend on `@bit/folland87.a24ui.button` which lives in the Bit.dev registry. `pnpm install` will fail until you authenticate with Bit or replace that dependency. Run `bit config set` or provide an npm token before installing.

## Next steps

## Deploying on Vercel

See [docs/vercel-deploy.md](docs/vercel-deploy.md).

- Move shared UI/store logic into `packages/` libraries.
- Replace the legacy AWS SNS/S3 implementations entirely with abstractions (LocalStack, MinIO, etc.) if you need more parity.
- Add automated tests/build targets to each project.json to benefit from Nx caching.
```