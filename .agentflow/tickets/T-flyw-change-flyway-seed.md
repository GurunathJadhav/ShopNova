---
type: ticket
id: T-flyw-change-flyway-seed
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
est_minutes: 35
requirements:
  - REQ-vysq-seed-data-15-20-fashion-products-with-vari
  - REQ-1w8h-mysql-database-with-spring-data-jpa-entiti
affected_tickets:
  - T-aywj-db-schema-seed
  - T-chg1-change-category-images
---

# T-flyw-change-flyway-seed: Flyway SQL Migrations & Seed Scripts (Category Images + Admin User)

## Source & Driver
Owner requested using Flyway (or Liquibase) to manage initial configuration/schema and seed data via SQL scripts, replacing `DataSeeder.java` (`CommandLineRunner`) and `picsum.photos` placeholders with category-accurate fashion images and a seeded admin account.

## Scope & Acceptance Criteria
- **AC-1 (Flyway Setup):** Add `org.flywaydb:flyway-core` and `org.flywaydb:flyway-mysql` to `backend/pom.xml`; configure `spring.flyway.enabled=true` and `spring.jpa.hibernate.ddl-auto=validate` (or `none`) in `application.yml`.
- **AC-2 (Schema Migration):** Create `backend/src/main/resources/db/migration/V1__init_schema.sql` defining all tables (`users`, `categories`, `products`, `product_images`, `product_variants`, `reviews`, `carts`, `cart_items`, `orders`, `order_items`).
- **AC-3 (Seed SQL Script):** Create `backend/src/main/resources/db/migration/V2__seed_initial_data.sql` seeding:
  - All 6 categories (`Outerwear`, `Shirts`, `Trousers`, `Knitwear`, `Footwear`, `Accessories`)
  - All 17 fashion products + variants + reviews with verified, category-accurate fashion image URLs from the internet
  - Initial `ADMIN` user account (`admin@atelier.test`) with BCrypt-hashed password
- **AC-4 (Tests & Verification):** Remove/retire `DataSeeder.java`, verify Flyway runs cleanly on MySQL + H2 tests, and confirm all backend/frontend tests pass.
