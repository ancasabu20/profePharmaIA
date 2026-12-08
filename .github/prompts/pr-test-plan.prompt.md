---
description: "Generate a comprehensive QA & Automated Test Plan (Jest + Playwright + API) for the current Pull Request"
agent: "agent"
tools: ["codebase", "terminal"]
---
Analyze the current Pull Request diff (`git diff main...HEAD` or current workspace changes) and generate a thorough, actionable **PR Test Plan**.

Target scope or ticket context (optional): ${input:scope:Describe any specific feature or user story context}

## Output Format
Generate a Markdown checklist ready to paste into the GitHub Pull Request description:

### Test Plan Overview
- **Changed Modules**: List affected features/services.
- **Risk Level**: Low / Medium / High (with justification).

### 1. Automated Unit & Component Tests (Jest + React Testing Library)
- [ ] List exact component test scenarios to execute via `npm test` in `apps/web-portal`.

### 2. End-to-End & Responsive Viewport Tests (Playwright)
- [ ] Desktop Chrome (`1280x720`) user journey checks.
- [ ] Mobile Chrome (`Pixel 5`) & Mobile Safari (`iPhone 13`) bottom navigation and touch layout checks.

### 3. Multilingual Verification (ES / EN / PT)
- [ ] Verify translation keys and layout overflow across Spanish, English, and Portuguese.

### 4. Clinical & Logistics Edge Cases
- [ ] Verify behavior when INVIMA returns `shortage_alert: true` or `NOT_FOUND_IN_CUM`.
- [ ] Verify cold-chain order rejection when courier `has_thermal_bag` is `false`.
- [ ] Verify invalid 4-digit `delivery_pin` rejection (`HTTP 400`).
