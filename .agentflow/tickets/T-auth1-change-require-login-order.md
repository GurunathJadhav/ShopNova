---
type: ticket
id: T-auth1-change-require-login-order
project_id: af-prj-ecommerce-2026
schema_version: 1.0.0
created: 2026-11-28T20:22:00Z
actor: agent
role: planner
ticket_type: change
priority: must
moscow: must
size: S
lane: standard
status: done
mvp: post-release-change
est_minutes: 25
requirements:
  - REQ-ysc7-multi-step-checkout-flow-with-form-validat
  - REQ-6xpk-stripe-test-mode-payment-integration
  - REQ-04d7-order-history-for-authenticated-users
affected_tickets:
  - T-f60a-checkout
  - T-9zyj-payment
  - T-strp-stripe-real-sdk
  - T-inr1-change-inr-stripe-checkout
---

# Change Request: T-auth1-change-require-login-order — Require Login Before Checkout & Ordering

## Source & Driver
- **Source:** Owner (`Gurunath Jadhav`)
- **Verbatim Request:** `/af-change one bug i got here , customers are able to do oreder without login and after they do order they are not able to see thier oreders this is wrong so when even customer whats to order they must login`
- **Driver:** `/api/payments/**` is currently `permitAll()` in `SecurityConfig.java`, allowing unauthenticated guests to place orders with `user_id = NULL`, which are then invisible in `Order History` (`/api/orders/my`).

## Impact Assessment (§S10.4)
- **Requirements Impact:**
  - `REQ-ysc7`, `REQ-6xpk`, `REQ-04d7`: Enforce authentication before checkout and payment so every order belongs to a logged-in `User` and appears in their Order History.
- **Tickets Impact:**
  - Updates `T-f60a-checkout`, `T-9zyj-payment`, `T-strp-stripe-real-sdk`, and `T-inr1-change-inr-stripe-checkout` behavior via this change ticket.
- **Architecture Impact:**
  - None. Uses existing JWT HttpOnly cookie authentication (`D-01xb`).

## Acceptance Criteria
- **AC-1 (Backend Auth Gate):** `SecurityConfig.java` requires `.authenticated()` for `/api/payments/**`, returning `401 Unauthorized` for unauthenticated requests. `PaymentController` links every created `Order` to the authenticated `User`.
- **AC-2 (Frontend Login Gate):** Unauthenticated users clicking Checkout (or visiting `#/checkout`) are shown a clear sign-in prompt / redirected to Sign In (`#/login`) and returned to checkout after signing in, with their cart preserved.
- **AC-3 (Tests & Build):** Backend JUnit tests, frontend Vitest tests, and `tsc --noEmit && vite build` pass with 0 errors.
