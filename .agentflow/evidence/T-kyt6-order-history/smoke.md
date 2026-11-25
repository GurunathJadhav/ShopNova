---
type: evidence
id: EV-j15a-smoke
project_id: af-prj-ecommerce-2026
schema_version: 1.0.0
created: 20261125T202105Z
actor: agent
role: implementer
ticket_id: T-kyt6-order-history
source_command: "af_test_runner.py smoke --url http://localhost:4173/"
truncated: false
---
# Live Runtime Smoke Check: T-kyt6-order-history

- Started server: `pnpm.cmd --dir frontend preview --port 4173 --strictPort` (pid 6300)
- HTTP probe OK (200) on http://localhost:4173/, 530 bytes received
- Artifact check OK: frontend/dist/index.html (534 bytes)
- Stopped server cleanly
