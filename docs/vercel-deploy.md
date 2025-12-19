# Deploying everything on a single Vercel project

The workspace now ships with a root-level [vercel.json](../vercel.json) that builds the two CRA apps and the Express API inside a **single** Vercel deployment. No extra configuration is required inside each app folder.

## Project settings

- Root Directory: repository root (`tabme-2025`)
- Build & Output Settings → Framework Preset: `Other`
- Vercel automatically detects pnpm from the root `packageManager` field.

With the default settings Vercel will:

1. Install dependencies once at the repo root via pnpm.
2. Run the `@vercel/static-build` builders declared in [vercel.json](../vercel.json) which execute `pnpm run build` inside `apps/customer` and `apps/restaurant` (producing CRA bundles in each `build/` folder).
3. Package `apps/api/api/index.js` as a serverless function that reuses the existing Express app.
4. Apply the routes declared in [vercel.json](../vercel.json#L17-L35) so:
   - `/api/*` hits the backend.
   - `/restaurant` (and its nested client routes) load the restaurant console.
   - every other path loads the customer app.

## Environment variables

Configure the following secrets under **Settings → Environment Variables** before deploying:

| Key | Value / Notes |
| --- | --- |
| `MONGODB_URI` | `mongodb+srv://tabme-test:<db_password>@cluster0.7so8c.mongodb.net/?appName=Cluster0` (replace `<db_password>` with the real credential). |
| `TABME_SESSION_SECRET` | Any long random string. |
| `TABME_SECRET` | Legacy JWT secret used by the API. |
| `CORS_ORIGIN` | Comma-separated list of allowed frontends. Leave blank to allow all origins. |
| `FEATURE_S3` | `true` if you have a real S3 bucket configured; keep `false` to use the on-disk path (not recommended on Vercel). |
| `FEATURE_SMS` | `false` unless AWS SNS + Twilio are configured. |

### No database migrations

The API uses plain MongoDB collections and does not ship with migration scripts. If you need sample data, run `pnpm seed:demo` locally and export it, or call the existing seed script against the remote cluster.

## Operational caveats on Vercel

- **Uploads**: with `FEATURE_S3=false` files are written to `apps/api/.data/uploads`, which is ephemeral on serverless. Use S3 in production.
- **Sessions**: the default `express-session` memory store does not persist between serverless invocations. Switch to a shared store (Redis, Mongo) or migrate to stateless auth for production reliability.
- **Node version**: the CRA apps rely on `NODE_OPTIONS=--openssl-legacy-provider`. Pin the Vercel Node runtime to 18.x if the build image changes.

## Testing locally before deploying

```sh
pnpm install
pnpm nx run @tabme/customer:build
pnpm nx run @tabme/restaurant:build
```

Then run `vercel dev` (or `pnpm dev`) to verify frontends and the API together.
