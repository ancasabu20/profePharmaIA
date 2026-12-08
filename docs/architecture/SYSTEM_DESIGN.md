# System Architecture & Domain Boundaries

## 1. Architectural Pattern
- **Monorepo Layout (`apps/` + `services/` + `infrastructure/`)**: Decouples user-facing clients from domain microservices while maintaining unified versioning.
- **Clean / Hexagonal Architecture (`services/clinical-dispatch-api`)**:
  - `domain/`: Pure Pydantic schemas and validation rules independent of transport or persistence.
  - `application/`: Use-case orchestration combining LLM extraction, INVIMA open-data verification, and courier assignment.
  - `infrastructure/`: Adapters for MongoDB (`motor`), Colombia Open Data SODA API (`datos.gov.co`), and OpenAI/Gemini multimodal clients.
  - `api/v1/`: Versioned HTTP REST controllers.
- **Feature-Based Architecture (`apps/web-portal`)**: Groups React pages and state by business capability (`auth`, `prescriptions`, `logistics`) rather than technical file types.

## 2. Colombia Open Data (`datos.gov.co`) Endpoints
- **Active Sanitary Registry (CUM)**: `https://www.datos.gov.co/resource/i7cb-raxc.json`
- **Vital Unavailables / Shortages**: `https://www.datos.gov.co/resource/sdmr-tfmf.json`
