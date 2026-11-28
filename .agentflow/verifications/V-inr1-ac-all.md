---
type: verification
id: V-inr1-ac-all
project_id: af-prj-ecommerce-2026
schema_version: 1.0.0
created: 2026-11-28T19:17:30Z
ticket_id: T-inr1-change-inr-stripe-checkout
actor: agent
role: implementer
result: pass
---
# Verification Evidence — T-inr1-change-inr-stripe-checkout

- **Backend (`mvn.cmd -f backend/pom.xml test`):** `Tests run: 18, Failures: 0, Errors: 0, Skipped: 0` (`BUILD SUCCESS`), including `createAndVerifyCheckoutSessionMarksOrderPaid` for `POST /api/payments/create-checkout-session` and `GET /api/payments/verify-session`.
- **Frontend (`pnpm.cmd --dir frontend test && pnpm.cmd --dir frontend run build`):** `15 passed (15)`, `59 passed (59)`, `tsc --noEmit && vite build` clean (`built in 3.32s`, 0 errors).
- **Currency & Checkout:** All storefront, PDP, cart, checkout, order confirmation, order history, and admin views display `₹` (`INR`), and live checkout creates a Stripe Hosted Checkout `Session` in `inr` and redirects to `checkout.stripe.com`.
