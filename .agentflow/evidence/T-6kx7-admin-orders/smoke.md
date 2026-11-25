---
type: evidence
id: EV-rssr-smoke
project_id: af-prj-ecommerce-2026
schema_version: 1.0.0
created: 20261125T202737Z
actor: agent
role: implementer
ticket_id: T-6kx7-admin-orders
source_command: "af_test_runner.py smoke --url http://localhost:4173/"
truncated: false
---
# Live Runtime Smoke Check: T-6kx7-admin-orders

- Started server: `pnpm.cmd --dir frontend preview --port 4173 --strictPort` (pid 3304)
- HTTP probe OK (200) on http://localhost:4173/, 530 bytes received
- Artifact check OK: frontend/dist/index.html (534 bytes)
- Stopped server cleanly
