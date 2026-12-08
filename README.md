# ProfeFarma AI — Enterprise Monorepo Architecture

Full-stack AI-driven clinical prescription validation and last-mile medication logistics platform for educators, integrating **Multimodal LLMs** with **Colombia Open Data (`datos.gov.co` — INVIMA CUM & Vital Unavailables)**.

## Monorepo Directory Layout

```text
ProfeFarmaAI-Enterprise/
├── apps/
│   └── web-portal/                       # Feature-Sliced React SPA (Responsive & Multilingual EN/ES/PT)
│       └── src/
│           ├── config/                   # Environment & runtime constants
│           ├── features/                 # Domain-driven UI modules (Auth, Prescriptions, Logistics)
│           ├── i18n/                     # Internationalization engine & dictionaries (es, en, pt)
│           └── shared/                   # Reusable Material Symbols icons, HTTP client & Layout
├── services/
│   └── clinical-dispatch-api/            # Clean Architecture FastAPI Microservice
│       └── src/
│           ├── api/v1/                   # Versioned REST endpoints & routers
│           ├── application/services/     # Business orchestration (LLM + INVIMA + Dispatch)
│           ├── core/                     # Centralized settings & security policies
│           ├── domain/schemas/           # Pydantic domain contracts & DTOs
│           └── infrastructure/           # External adapters (MongoDB Motor, datos.gov.co SODA, LLM)
├── infrastructure/
│   └── docker/                           # Multi-service orchestration (MongoDB, API, Web Portal)
└── docs/
    └── architecture/                     # System design, data contracts & Open Data flow specs
```

## Quick Start (Local or Docker)

### Option A: Docker Compose (Full Stack)
```bash
docker compose -f infrastructure/docker/docker-compose.yml up --build
```

### Option B: Manual Service Execution
1. **Clinical Dispatch API (`services/clinical-dispatch-api`)**:
```bash
cd services/clinical-dispatch-api
pip install -r requirements.txt
uvicorn src.main:app --reload --port 8000
```
2. **Web Portal (`apps/web-portal`)**:
```bash
cd apps/web-portal
npm install
npm run dev
```

<img width="2720" height="1530" alt="image" src="https://github.com/user-attachments/assets/45b502c8-e656-425f-9464-5ffafd44cce4" />

