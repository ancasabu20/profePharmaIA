# ProfeFarma AI — Repository Custom Instructions

## Project Overview
ProfeFarma AI is an enterprise monorepo for Colombian educator medication management (FOMAG / Magisterio), combining Multimodal LLM prescription extraction, real-time verification against Colombia Open Data (`datos.gov.co` — INVIMA CUM `i7cb-raxc` and Vital Unavailables `sdmr-tfmf`), and last-mile courier dispatch.

## Monorepo Architecture
- `apps/web-portal/`: Feature-sliced React 18 SPA (`src/features/{auth,prescriptions,logistics}`, `src/shared/`, `src/i18n/`).
- `services/clinical-dispatch-api/`: Clean Architecture FastAPI microservice (`src/api/v1/`, `src/application/`, `src/domain/`, `src/infrastructure/`).
- `infrastructure/docker/`: Multi-container Docker Compose definitions.

## Core Engineering & Domain Standards
1. **Regulatory Compliance (Colombia)**:
   - Cold-chain prescriptions (`requires_cold_chain: true`) MUST only be assigned to couriers with `courier_profile.has_thermal_bag === true`.
   - Every delivery requires a 4-digit teacher `delivery_pin` before transitioning to `delivered`.
2. **Frontend Conventions**:
   - Use functional React components with hooks.
   - All user-visible strings must use `react-i18next` (`t(...)`) and exist in `es.json`, `en.json`, and `pt.json`.
   - Use `MaterialIcon` (`material-symbols-outlined`) for UI iconography and mobile-first Tailwind CSS utility classes.
   - Write code comments in English.
3. **Backend Conventions**:
   - Keep `domain/schemas/` pure Pydantic DTOs without database or HTTP dependencies.
   - Use async Motor queries (`await database.<collection>...`) and never expose `password` fields in API responses.
