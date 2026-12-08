---
applyTo: "apps/web-portal/src/**/*.{js,jsx}"
---
# React Web Portal Standards

- Place domain-specific views inside `src/features/<domain>/pages/` and shared UI primitives inside `src/shared/components/`.
- Query elements in Jest tests by accessible role, label, or visible text using `@testing-library/react` rather than fragile CSS selectors.
- Ensure touch targets on mobile viewports remain accessible (`min-h-[48px]` / `py-3`).
