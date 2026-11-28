---
type: ticket
id: T-strp-stripe-real-sdk
project_id: af-prj-ecommerce-2026
schema_version: 1.0.0
created: 2026-11-28T18:47:00Z
actor: agent
role: planner
ticket_type: change
priority: must
moscow: must
size: M
lane: standard
status: done
mvp: post-release-change
est_minutes: 40
requirements:
  - REQ-6xpk-stripe-test-mode-payment-integration
affected_tickets:
  - T-9zyj-payment
---

# T-strp-stripe-real-sdk: Real Stripe Test-Mode SDK Integration

## Gap Identified
`PaymentController.java` currently generates a simulated `pi_test_<uuid>` intent without calling the Stripe API, and `StripePaymentForm.tsx` uses a simulated card form rather than Stripe.js / Elements.

## Scope & Acceptance Criteria
- **AC-1 (Env & Security):** Store `STRIPE_SECRET_KEY` (`sk_test_...`) and `VITE_STRIPE_PUBLISHABLE_KEY` (`pk_test_...`) in gitignored `.env` files only (never hardcoded or committed), per `D-kvwb-payment-stripe-test-mode-integration`.
- **AC-2 (Backend Stripe Java SDK):** Add `com.stripe:stripe-java` to `backend/pom.xml`; update `PaymentController.createPaymentIntent` to create a real Stripe `PaymentIntent` via `PaymentIntent.create(...)` (with graceful test fallback when key is absent in unit tests) and verify payment status in `confirmPayment`.
- **AC-3 (Frontend Stripe Elements):** Add `@stripe/stripe-js` and `@stripe/react-stripe-js` to `frontend/package.json`; update `StripePaymentForm.tsx` to confirm payments with Stripe Elements (`CardElement` / `PaymentElement`) using `clientSecret` and `VITE_STRIPE_PUBLISHABLE_KEY`.
- **AC-4 (Tests & Build):** Backend JUnit tests, frontend Vitest tests, and `tsc --noEmit && vite build` pass with zero errors.
