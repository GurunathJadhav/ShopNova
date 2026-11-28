---
type: approval
id: A-chg2-change-flyway-stripe
project_id: af-prj-ecommerce-2026
schema_version: 1.0.0
created: 2026-11-28T18:47:30Z
actor: Gurunath Jadhav
role: approver
approved_by: Gurunath Jadhav
target_record: T-flyw-change-flyway-seed, T-strp-stripe-real-sdk
verbatim_quote: "Approved"
high_risk: true
---
# Change & Runtime Dependency Approval by Gurunath Jadhav

Approved:
- `T-flyw-change-flyway-seed` (consolidates `T-chg1-change-category-images`): Flyway SQL schema & seed scripts, category-accurate fashion images, seeded `ADMIN` user (`admin@atelier.test`), runtime deps `flyway-core` + `flyway-mysql`.
- `T-strp-stripe-real-sdk`: Real Stripe Java SDK + Stripe.js/Elements integration with `.env` test keys, runtime deps `com.stripe:stripe-java`, `@stripe/stripe-js`, `@stripe/react-stripe-js`.

> Approved
