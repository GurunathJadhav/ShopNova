---
type: manifest
id: M-s34e-seo
project_id: af-prj-ecommerce-2026
schema_version: 1.0.0
created: 20261128T180800Z
actor: agent
role: implementer
ticket_id: T-s34e-seo
status: approved
approved_by: Gurunath Jadhav (standing approval SA1)
approval_ref: A-s34e-sa1
allowed_to_modify:
  - frontend/index.html
  - frontend/src/App.tsx
  - frontend/src/components/StorefrontHomepage.tsx
allowed_to_create:
  - frontend/src/utils/seo.ts
  - frontend/src/components/SeoAndSemantics.test.tsx
edit_budget: "S"
---
# Edit Manifest — T-s34e-seo

## Criterion Mapping
- **AC1 (Unique title, description, and Open Graph meta tags on every page):** `frontend/index.html`, `frontend/src/utils/seo.ts`, `frontend/src/App.tsx`, `frontend/src/components/SeoAndSemantics.test.tsx`
- **AC2 (Semantic HTML elements header, nav, main, section, article, footer throughout):** `frontend/src/App.tsx`, `frontend/src/components/StorefrontHomepage.tsx`, `frontend/src/components/SeoAndSemantics.test.tsx`
