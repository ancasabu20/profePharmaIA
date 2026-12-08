---
description: "Generate Jest + React Testing Library unit tests for a React component or page in apps/web-portal"
agent: "agent"
tools: ["codebase"]
---
Generate comprehensive Jest and React Testing Library tests for the selected React file: ${input:targetFile:Path to the React component or page}

## Rules
- Use `@testing-library/react` (`render`, `screen`, `waitFor`) and `@testing-library/user-event`.
- Query elements by accessible role, placeholder, or visible text (`getByRole`, `getByPlaceholderText`, `getByText`).
- Mock `httpRequest` from `shared/services/httpClient` cleanly using `jest.mock(...)`.
- Wrap components that use `useTranslation` or `useNavigate` with `I18nextProvider` and `MemoryRouter`.
- Cover happy paths, validation/API errors, and multilingual rendering.
