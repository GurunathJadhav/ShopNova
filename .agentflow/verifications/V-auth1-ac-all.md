---
type: verification
id: V-auth1-ac-all
project_id: af-prj-ecommerce-2026
schema_version: 1.0.0
created: 2026-11-28T20:26:00Z
ticket_id: T-auth1-change-require-login-order
actor: agent
role: implementer
result: pass
---
# Verification Evidence — T-auth1-change-require-login-order

- **Backend (`mvn.cmd -f backend/pom.xml test`):** `Tests run: 19, Failures: 0, Errors: 0, Skipped: 0` (`BUILD SUCCESS`), including `paymentsRequireAuthentication()` verifying `401 Unauthorized` for unauthenticated `/api/payments/create-intent`, `/api/payments/create-checkout-session`, and `/api/payments/confirm`.
- **Frontend (`pnpm.cmd --dir frontend test && pnpm.cmd --dir frontend run build`):** `15 passed (15)`, `59 passed (59)`, `tsc --noEmit && vite build` clean (`built in 2.74s`, 0 errors).
- **Auth Gate:** Unauthenticated users clicking Checkout are redirected to Sign In (`#/login`) and returned to `#/checkout` upon login; direct `#/checkout` access while logged out renders `checkout-auth-required`.
