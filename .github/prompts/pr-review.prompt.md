---
description: "Perform a structured Pull Request review for ProfeFarma AI (Security, Domain Rules, i18n, and Tests)"
agent: "agent"
tools: ["codebase", "terminal"]
---
Perform a comprehensive Pull Request code review of the current branch changes against `main`.

## Steps
1. Run `git diff main...HEAD` (or inspect staged/unstaged git changes if no branch diff exists) to identify all modified files across `apps/web-portal` and `services/clinical-dispatch-api`.
2. Evaluate every change against these 5 mandatory dimensions:
   - **Clinical & Logistics Domain Rules**: Cold-chain thermal bag enforcement, INVIMA CUM verification (`i7cb-raxc` / `sdmr-tfmf`), and 4-digit `delivery_pin` validation.
   - **Security & Data Privacy**: No exposed passwords, tokens, or unvalidated `ObjectId` conversions.
   - **Multilingual Completeness**: Any new UI label in `apps/web-portal` must exist in `es.json`, `en.json`, and `pt.json`.
   - **Responsive & Accessibility Quality**: Mobile-first Tailwind classes and accessible ARIA labels/roles.
   - **Test Coverage**: Corresponding Jest (`apps/web-portal`) or Playwright E2E test updates.

Focus emphasis (optional): ${input:focus:Any specific area to emphasize (e.g. security, i18n, react-tests)?}

## Output Format
Structure your review strictly as:
### 1. PR Summary
Concise overview of what changed and architectural impact.

### 2. Critical Issues (Must Fix Before Merge)
- **[File:Line]** Clear description of the bug/vulnerability + concrete fix snippet.

### 3. Suggestions & Improvements
- **[File:Line]** Performance, readability, or maintainability recommendations.

### 4. Good Practices Observed
- Highlight clean patterns worth keeping.
