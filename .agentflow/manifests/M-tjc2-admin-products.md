---
type: manifest
id: M-tjc2-admin-products
project_id: af-prj-ecommerce-2026
schema_version: 1.0.0
created: 20261128T173500Z
actor: agent
role: implementer
ticket_id: T-tjc2-admin-products
status: approved
approved_by: Gurunath Jadhav (standing approval SA1)
approval_ref: A-tjc2-sa1
allowed_to_modify:
  - backend/src/main/java/com/testadm/app/product/ProductService.java
  - backend/src/main/java/com/testadm/app/repository/ProductRepository.java
  - frontend/src/App.tsx
  - frontend/src/index.css
allowed_to_create:
  - backend/src/main/java/com/testadm/app/admin/AdminProductController.java
  - backend/src/test/java/com/testadm/app/admin/AdminProductControllerTest.java
  - frontend/src/components/AdminProductsPage.tsx
  - frontend/src/components/AdminProductsPage.test.tsx
edit_budget: "M"
---
# Edit Manifest — T-tjc2-admin-products

## Criterion Mapping
- **AC1 (Paginated product table with search, sort, Create Product button):** `ProductRepository.java`, `AdminProductController.java`, `AdminProductsPage.tsx`, `App.tsx`, `index.css`, `AdminProductControllerTest.java`, `AdminProductsPage.test.tsx`
- **AC2 (Create/Edit/Delete product with name, description, price, category, images, variants):** `AdminProductController.java`, `AdminProductsPage.tsx`, `index.css`, `AdminProductControllerTest.java`, `AdminProductsPage.test.tsx`
- **AC3 (Edit variant stock & reflect in DB and storefront):** `AdminProductController.java`, `AdminProductsPage.tsx`, `App.tsx`, `AdminProductControllerTest.java`, `AdminProductsPage.test.tsx`

## Explicitly Not Touched
- `SecurityConfig.java` (already restricts `/api/admin/**` to `ROLE_ADMIN`)
- `package.json`, lockfiles, `.agentflow/` policy files
