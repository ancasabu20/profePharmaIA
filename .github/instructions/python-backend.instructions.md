---
applyTo: "services/clinical-dispatch-api/src/**/*.py"
---
# FastAPI Clinical Dispatch Standards

- Enforce strict Pydantic v2 validation on all incoming request DTOs in `src/domain/schemas/contracts.py`.
- Handle external `datos.gov.co` SODA API timeouts gracefully with fallback states (`UNVERIFIED` / `NOT_FOUND_IN_CUM`).
- Strip sensitive credentials (`password`) before returning serialized MongoDB documents.
