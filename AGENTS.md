# AGENTS.md — Automated Code Review & Agent Guidelines

When reviewing pull requests or generating changes in `ProfeFarmaAI-Enterprise`:
- Verify that any new UI text is added across all three locales (`es.json`, `en.json`, `pt.json`).
- Ensure cold-chain safety checks (`requires_cold_chain` vs `has_thermal_bag`) and 4-digit `delivery_pin` validations are never bypassed.
- Confirm that unit tests (Jest + React Testing Library for `apps/web-portal`, Pytest for `services/clinical-dispatch-api`) cover new branches and edge cases.
- Reject hardcoded secrets, API keys, or MongoDB URIs; require environment configuration via `ENV` or `Settings`.
