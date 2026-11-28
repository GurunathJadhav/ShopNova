---
type: manifest
id: M-wbd8-a11y
project_id: af-prj-ecommerce-2026
schema_version: 1.0.0
created: 20261128T180100Z
actor: agent
role: implementer
ticket_id: T-wbd8-a11y
status: approved
approved_by: Gurunath Jadhav (standing approval SA1)
approval_ref: A-wbd8-sa1
allowed_to_modify:
  - frontend/src/styles/tokens.css
  - frontend/src/index.css
  - frontend/src/App.tsx
  - frontend/src/components/ui/Modal.tsx
allowed_to_create:
  - frontend/src/components/Accessibility.test.tsx
edit_budget: "S"
---
# Edit Manifest — T-wbd8-a11y

## Criterion Mapping
- **AC1 (Visible focus indicator & logical tab order):** `index.css`, `App.tsx`, `Modal.tsx`, `Accessibility.test.tsx`
- **AC2 (ARIA labels & landmark/dialog semantics):** `App.tsx`, `Modal.tsx`, `Accessibility.test.tsx`
- **AC3 (WCAG 2.1 AA contrast ratios in design tokens):** `tokens.css`, `Accessibility.test.tsx`
