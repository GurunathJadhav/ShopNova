---
type: manifest
id: M-9zyj-plan
project_id: af-prj-ecommerce-2026
schema_version: 1.0.0
created: 20261125T193900Z
actor: agent
role: implementer
ticket_id: T-9zyj-payment
status: approved
approved_by: Gurunath Jadhav (standing approval SA1)
approval_ref: A-9zyj-sa1
allowed_to_modify:
  - frontend/src/App.tsx
  - frontend/src/components/CartDrawer.tsx
  - frontend/src/index.css
allowed_to_create:
  - backend/src/main/java/com/testadm/app/payment/PaymentController.java
  - backend/src/test/java/com/testadm/app/payment/PaymentControllerTest.java
  - frontend/src/components/StripePaymentForm.tsx
  - frontend/src/components/OrderConfirmationPage.tsx
  - frontend/src/components/PaymentAndConfirmation.test.tsx
edit_budget: "vertical slice within ticket size limit (M: <= 12 files / 800 lines)"
---
# Edit Manifest — T-9zyj-payment
- `backend/src/main/java/com/testadm/app/payment/PaymentController.java`: Criteria 1, 2, 3 (Stripe PaymentIntent creation, payment confirmation creating PAID order in DB, order lookup)
- `backend/src/test/java/com/testadm/app/payment/PaymentControllerTest.java`: Backend integration tests for payment & order persistence
- `frontend/src/components/StripePaymentForm.tsx`: Criteria 1, 2 (Embedded Stripe Elements card form, validation, test card 4242 submission)
- `frontend/src/components/OrderConfirmationPage.tsx`: Criterion 3 (Order confirmation summary: order number, items, shipping address, payment total, estimated delivery)
- `frontend/src/components/PaymentAndConfirmation.test.tsx`: Frontend tests for Criteria 1, 2, 3
- `frontend/src/components/CartDrawer.tsx`: Wire Proceed to Checkout to open `#/checkout`
- `frontend/src/App.tsx`: Route `#/checkout` and `#/order-confirmation/:orderNumber`
- `frontend/src/index.css`: Responsive styles for Stripe Elements payment form and Order Confirmation page
