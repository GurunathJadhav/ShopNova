---
type: ticket
id: T-inr1-change-inr-stripe-checkout
project_id: af-prj-ecommerce-2026
schema_version: 1.0.0
created: 2026-11-28T19:09:00Z
actor: agent
role: planner
ticket_type: change
priority: must
moscow: must
size: M
lane: standard
status: done
mvp: post-release-change
est_minutes: 45
requirements:
  - REQ-6xpk-stripe-test-mode-payment-integration
  - REQ-ysc7-multi-step-checkout-flow-with-form-validat
  - REQ-h6zk-persistent-shopping-cart-with-add-remove-u
  - REQ-4k3v-responsive-storefront-homepage-with-hero-f
  - REQ-caht-product-detail-page-with-image-gallery-var
  - REQ-3qmw-admin-dashboard-product-crud-inventory-man
  - REQ-93rg-admin-dashboard-order-management-and-statu
  - REQ-04d7-order-history-for-authenticated-users
affected_tickets:
  - T-strp-stripe-real-sdk
  - T-9zyj-payment
  - T-f60a-checkout
  - T-219m-cart
  - T-36pq-homepage
  - T-1f2w-pdp
  - T-tjc2-admin-products
  - T-6kx7-admin-orders
  - T-kyt6-order-history
---

# Change Request: T-inr1-change-inr-stripe-checkout — All Amounts in INR + Native Stripe Hosted Checkout Page

## Source & Driver
- **Source:** Owner (`Gurunath Jadhav`)
- **Verbatim Request:** `/af-change i need all amount in INR and same stripe also i need in INR and i need native srtpe page where i can provide card details and do payment`
- **Driver:** Storefront, cart, checkout, admin, order history, and Stripe payments currently display and process amounts in `USD` (`$`), and checkout uses an embedded form instead of redirecting to Stripe's native hosted checkout page (`checkout.stripe.com`).

## Impact Assessment (§S10.4)
- **Requirements Impact:**
  - `REQ-6xpk`: Switch Stripe integration to `INR` currency and Stripe Hosted Checkout (`Session`) redirecting to `checkout.stripe.com`.
  - `REQ-ysc7`, `REQ-h6zk`, `REQ-4k3v`, `REQ-caht`, `REQ-3qmw`, `REQ-93rg`, `REQ-04d7`: Format all monetary amounts in `INR` (`₹`).
- **Tickets Impact:**
  - Updates currency formatting and checkout flow across 9 completed tickets (`T-strp-stripe-real-sdk`, `T-9zyj-payment`, `T-f60a-checkout`, `T-219m-cart`, `T-36pq-homepage`, `T-1f2w-pdp`, `T-tjc2-admin-products`, `T-6kx7-admin-orders`, `T-kyt6-order-history`) via this single vertical-slice change ticket.
- **Architecture Impact:**
  - `D-kvwb-payment-stripe-test-mode-integration` remains valid (Stripe test mode via `.env`), extended to Stripe Hosted Checkout (`Session`) in `INR`.
- **Budget & Gate Impact:**
  - Requires updating currency formatting in frontend components/tests, adding Stripe `Session` endpoints (`POST /api/payments/create-checkout-session`, `GET /api/payments/verify-session`) on backend, and re-running full backend/frontend test suites + Vite build.

## Acceptance Criteria
- **AC-1 (INR Formatting Everywhere):** Shared `formatINR` helper (`₹`) used across storefront, PDP, cart drawer, checkout, order confirmation, order history, and admin products/orders.
- **AC-2 (Backend Stripe Hosted Checkout in INR):** `POST /api/payments/create-checkout-session` creates a Stripe Checkout `Session` in `inr` (paise = amount * 100) with `success_url` and `cancel_url`, saves a `PENDING` order, and returns `{ sessionId, url }`. `GET /api/payments/verify-session?sessionId=...` verifies `paymentStatus == "paid"` via Stripe and marks the order `PAID`.
- **AC-3 (Frontend Redirect to Native Stripe Page):** Clicking Pay on checkout redirects the browser to Stripe's hosted `checkout.stripe.com` page (`url`), and returning via `success_url` verifies the session and displays `OrderConfirmationPage`.
- **AC-4 (Tests & Build):** All backend JUnit tests, frontend Vitest tests, and `tsc --noEmit && vite build` pass with 0 errors.
