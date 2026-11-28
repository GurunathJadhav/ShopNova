---
type: ticket
id: T-chg1-change-category-images
project_id: af-prj-ecommerce-2026
schema_version: 1.0.0
created: 2026-11-28T18:44:00Z
actor: agent
role: planner
ticket_type: change
priority: must
moscow: must
size: S
lane: standard
status: done
completed_via: T-flyw-change-flyway-seed
mvp: post-release-change
est_minutes: 25
requirements:
  - REQ-vysq-seed-data-15-20-fashion-products-with-vari
affected_tickets:
  - T-aywj-db-schema-seed
---

# Change Request: T-chg1-change-category-images — Category-Accurate Product Images

## Source & Driver
- **Source:** Owner (`Gurunath Jadhav`)
- **Verbatim Request:** `/af-change , images are not correct check from intenate for each category and do we have admin or here if we have give credentials of it to login`
- **Driver:** `DataSeeder.java` currently seeds `https://picsum.photos/seed/...` URLs (per `REQ-vysq`), which display random non-fashion images instead of clothing/footwear/accessories matching each category.

## Impact Assessment (§S10.4)
- **Requirements Impact:**
  - `REQ-vysq-seed-data-15-20-fashion-products-with-vari`: Replace `picsum.photos placeholder images` with curated, category-accurate fashion photography URLs (e.g., Unsplash) across all 6 categories (`Outerwear`, `Shirts`, `Trousers`, `Knitwear`, `Footwear`, `Accessories`).
- **Tickets Impact:**
  - `T-aywj-db-schema-seed` (`done`): Seeded image URLs in `backend/src/main/java/com/testadm/app/seed/DataSeeder.java` will be superseded by this change ticket.
  - New change ticket: `T-chg1-change-category-images` (`size: S`, `lane: standard`, `status: done
completed_via: T-flyw-change-flyway-seed`).
- **Architecture Impact:**
  - None. Existing ADRs (`D-01xb`, `D-cvv5`, `D-kvwb`, `D-mqm2`, `D-tse3`) remain valid.
- **Budget & Gate Impact:**
  - Project is currently in `release` phase (`edit_lock: locked`). Approving this change requires unlocking for `T-chg1-change-category-images` (1 file in `backend/src/.../DataSeeder.java`, plus optional admin seed if requested), updating existing `picsum.photos` rows in MySQL if already seeded, and re-running the test suite + live smoke check.
