# Tabme Modernization Plan

## Goals
- Unify all three apps under a consistent toolchain (Nx + pnpm) with fast builds and caching.
- Upgrade every runtime to currently supported versions (Node 20 LTS, React 18, Express 4.19+, Mongoose 8, etc.).
- Replace deprecated/abandoned libraries with actively maintained alternatives.
- Improve UI consistency, accessibility, and performance across customer and restaurant surfaces.
- Introduce stronger typing, linting, and automated tests to prevent regressions.

## Phase 1 – Tooling baseline (shared)
1. **Node & Nx**: pin repo to Node 20 LTS, upgrade Nx to latest 20.x along with eslint/prettier/typescript.
2. **Workspace hygiene**: enable `pnpm lint`/`pnpm test` targets, add CI config, ensure docker services work with new Node version.
3. **Env & secrets**: consolidate `.env.example` (already started) and add schema validation via `zod` or `envsafe` inside each app.
4. **Git hooks**: add Husky + lint-staged for formatting/tests before commit.

## Phase 2 – API stack
1. **Dependencies**:
   - `express` → 4.19.x, `mongoose` → 8.x, `jsonwebtoken` → 9.x, `dotenv` → 16.x, `cors` → 2.8/latest, `multer` → 1.4.5-lts.1, drop Jade in favor of Pug or plain JSON.
   - Replace `shortid` with `nanoid`, remove unused AWS SDK pieces where S3 is disabled locally.
2. **Structure**:
   - Convert common utilities to ES modules with TypeScript (ts-node + SWC) or stay CommonJS but add JSDoc types.
   - Add centralized error handling, celebrate/Joi request validation, and winston/pino logging.
3. **Testing**:
   - Add Jest + supertest API tests for key routes, wire into Nx targets.
4. **Security**:
   - Use Helmet, cookie flags, rotate secrets via config service, ensure mongoose models use schema-level validation.

## Phase 3 – Customer web app
1. **Build system**: migrate from CRA 3.4 to Nx React app with Vite + SWC (supports React Fast Refresh, TS). Drop `react-scripts`.
2. **React core**: upgrade to React 18.3, React Router 6.27, Redux Toolkit + RTK Query, react-i18next 13+, Stripe 4+.
3. **UI kit**: adopt MUI 5 or Chakra UI + Tailwind for layout consistency, replace legacy Material-UI v0 components.
4. **State and data**: refactor API calls to typed fetch layer, add TanStack Query for caching, unify forms with React Hook Form + Zod.
5. **Testing & quality**: add Vitest + Testing Library, Playwright smoke flows, Storybook for shared components.
6. **Accessibility/Performance**: lazy-load large routes, optimize leaflet usage, audit Lighthouse.

## Phase 4 – Restaurant web app
1. **Repeat Vite + React 18 migration**, aligning dependencies with customer app to reuse shared UI package under `libs/ui`.
2. **Data-heavy features**: move CSV/export logic to web workers, ensure dashboards use performant charting lib (Recharts 3 or Tremor).
3. **Admin UX**: implement responsive layouts, keyboard shortcuts, toast notifications, and consistent theming.

## Phase 5 – Shared libraries & DX
1. Create `libs/ui` for buttons/forms/modals, `libs/api-client` for axios/fetch wrappers, `libs/translations` for i18n messages.
2. Generate API client from OpenAPI or typed contracts to avoid drift.
3. Add smoke e2e tests (Playwright) that cover key customer/restaurant workflows against dockerized services.

## Suggested Sequencing
1. Tooling baseline (Phase 1) – low risk, unlocks caching + lint.
2. API upgrades (Phase 2) – ensures backend ready for new clients.
3. Customer app migration (Phase 3) – primary user surface.
4. Restaurant app migration (Phase 4) – reuses new shared libs.
5. Shared libs/tests (Phase 5) – ongoing as new components stabilize.

Each phase should land as its own PR to keep reviews manageable and allow incremental releases.
