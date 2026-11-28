---
type: release
id: REL-0.1.0
project_id: af-prj-ecommerce-2026
schema_version: 1.0.0
version: 0.1.0
created: 2026-11-28T18:36:00Z
actor: agent
role: release-manager
---

# Release Notes — TEST-ADM-APP v0.1.0

## Summary
Initial full-stack release of **TEST-ADM-APP**, a modern E-Commerce web application built with React 18 + TypeScript + Vite + Tailwind CSS v4 (frontend) and Spring Boot 3.4.1 + Java 21 + Spring Security + JPA + MySQL (backend).

## Changelog (17/17 Tickets Complete across 3 MVPs)
- **Foundation & Design System:** Monorepo scaffolding (`T-079s`), MySQL schema & seed data (`T-aywj`), modern minimal design system with dark/light theme (`T-dhn1`).
- **Storefront & Discovery:** Storefront homepage (`T-36pq`), product detail page (`T-1f2w`), search & sort (`T-qqsn`), SEO metadata (`T-s34e`), accessibility audit & fixes (`T-wbd8`).
- **Cart, Auth, Checkout & Payments:** Shopping cart drawer & persistence (`T-219m`), JWT HttpOnly cookie auth (`T-fegr`), checkout flow (`T-f60a`), Stripe test-mode payment integration (`T-9zyj`), order history (`T-kyt6`).
- **Admin & Polish:** Admin product management (`T-tjc2`), admin order management (`T-6kx7`), loading/error/empty state polish (`T-8tth`), end-to-end verification (`T-rjh2`).

## Verification & Quality Summary
- **Regression Suite (`V-reg1-regression`):** 77/77 automated tests passing (18/18 backend JUnit, 59/59 frontend Vitest across 15 test files), `tsc --noEmit && vite build` clean (0 errors, 0 skipped).
- **Live Smoke Checks:** Verified via `V-2pme-smoke` and `V-9je8-smoke` (HTTP 200, 0 console errors).
- **Secret Scan:** 0 hardcoded secrets/keys detected in `frontend/src` or `backend/src`.
- **Dependency Audit:** `pnpm audit` reported 15 dev-dependency vulnerabilities (`vitest`/`vite`/`tinypool`: 3 critical, 1 high, 10 moderate, 1 low); runtime production dependencies (`react`, `react-dom`, `lucide-react`) checked via `pnpm audit --prod`.

## Rollback Procedure
1. **Frontend:** Re-deploy the previous `frontend/dist` static bundle or revert to the prior Git commit (`git checkout <prev-tag-or-sha>`) and run `cd frontend && pnpm.cmd run build`.
2. **Backend:** Stop the Spring Boot 3.4.1 service, revert to the previous JAR/commit, and restart against the database.
3. **Database:** If schema changes were applied, restore from the pre-release MySQL backup snapshot before restarting the previous backend version.
