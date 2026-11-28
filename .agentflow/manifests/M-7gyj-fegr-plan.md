---
type: manifest
id: M-7gyj-fegr-plan
project_id: af-prj-ecommerce-2026
schema_version: 1.0.0
created: 20261125T200005Z
actor: agent
role: implementer
ticket_id: T-fegr-auth
status: approved
approved_by: Gurunath Jadhav (standing approval SA1)
approval_ref: A-mv9t-sa1-fegr
allowed_to_modify:
  - backend/pom.xml
  - frontend/src/App.tsx
  - frontend/src/App.test.tsx
  - frontend/src/index.css
allowed_to_create:
  - backend/src/main/java/com/testadm/app/auth/JwtService.java
  - backend/src/main/java/com/testadm/app/auth/JwtCookieAuthenticationFilter.java
  - backend/src/main/java/com/testadm/app/auth/SecurityConfig.java
  - backend/src/main/java/com/testadm/app/auth/AuthController.java
  - backend/src/test/java/com/testadm/app/auth/AuthControllerTest.java
  - frontend/src/types/auth.ts
  - frontend/src/services/authService.ts
  - frontend/src/components/AuthPages.tsx
  - frontend/src/components/AuthPages.test.tsx
edit_budget: "vertical slice within ticket size limit"
---
# Edit Manifest — T-fegr-auth
