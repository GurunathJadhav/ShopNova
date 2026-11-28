---
type: verification
id: V-flyw-ac-all
project_id: af-prj-ecommerce-2026
schema_version: 1.0.0
created: 2026-11-28T18:55:00Z
ticket_id: T-flyw-change-flyway-seed
actor: agent
role: implementer
result: pass
---
# Verification Evidence — T-flyw-change-flyway-seed

- **Command:** `mvn.cmd -f backend/pom.xml test` -> `Tests run: 17, Failures: 0, Errors: 0, Skipped: 0` (`BUILD SUCCESS`).
- **Flyway:** `V1__init_schema.sql` and `V2__seed_initial_data.sql` executed and validated with `spring.jpa.hibernate.ddl-auto=validate`.
- **Seeded Data:** 18 products with category-accurate HTTPS images (0 `picsum.photos`), 6 categories, 54+ variants, 21 reviews, and `ADMIN` user `admin@atelier.test`.
