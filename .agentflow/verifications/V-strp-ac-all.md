---
type: verification
id: V-strp-ac-all
project_id: af-prj-ecommerce-2026
schema_version: 1.0.0
created: 2026-11-28T19:01:00Z
ticket_id: T-strp-stripe-real-sdk
actor: agent
role: implementer
result: pass
---
# Verification Evidence — T-strp-stripe-real-sdk

- **Backend (`mvn.cmd -f backend/pom.xml test`):** `Tests run: 17, Failures: 0, Errors: 0, Skipped: 0` (`BUILD SUCCESS`). Verified live Stripe `PaymentIntent.create` returned a real `pi_3...` intent with `STRIPE_SECRET_KEY` from `backend/.env`, and deterministic fallback when `stripe.secret-key=` in `PaymentControllerTest`.
- **Frontend (`pnpm.cmd --dir frontend test && pnpm.cmd --dir frontend run build`):** `15 passed (15)`, `59 passed (59)`, `tsc --noEmit && vite build` clean (`dist/assets/index-CUSo_T4i.js`, 0 errors).
- **Secrets:** Test keys from `Stripe keys.txt` written only to gitignored `backend/.env` and `frontend/.env`.
