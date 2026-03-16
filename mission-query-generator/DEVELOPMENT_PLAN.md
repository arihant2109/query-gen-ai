# Mission Query Generator - Working Development Plan

This document tracks the engineering work derived from `query_generator_development_plan.md`. It stays close to the original intent while recording concrete progress and next steps.

---

## Project Snapshot
- **Stack:** React 18, Vite, TypeScript, Tailwind, SheetJS, Google Gemini API.
- **Goal:** Convert flexible Excel inputs into validated SQL INSERT statements with AI assistance.
- **Status:** Foundation phase underway (scaffolding + design system setup).

---

## Milestones & Status
| Phase | Focus | Target | Status | Notes |
| --- | --- | --- | --- | --- |
| 1. Foundation | Project scaffolding, styling baseline, API wiring | Week 1 | 🟡 In progress | Vite app + Tailwind configured, directories scaffolded |
| 2. Excel Parser & Interpretation | Upload UX, SheetJS integration, Gemini prompt plumbing | Week 1-2 | ⬜ Pending | Blocked by finalized data contracts |
| 3. Validation System | Business rule enforcement, fixes workflow | Week 2 | ⬜ Pending | Requires schema context + interpreter output |
| 4. SQL Generation | Dependency-aware inserts, explanations | Week 2-3 | ⬜ Pending | Depends on validated data model |
| 5. Chat Interface | Conversational modifications | Week 3 | ⬜ Pending | Needs Gemini streaming + state mgmt |
| 6. Polish & Testing | UX polish, accessibility, QA | Week 3-4 | ⬜ Pending | -- |
| 7. Deployment | Hosting, observability, CI/CD | Week 4 | ⬜ Pending | -- |

---

## Current Sprint Focus (Foundation)
- ✅ Initialize Vite + React + TypeScript project.
- ✅ Install core dependencies (Tailwind, SheetJS, lucide-react, helpers).
- ✅ Configure Tailwind content scanning + design tokens.
- ✅ Scaffold project directories (`components`, `lib`, `prompts`, `types`, `hooks`, template assets).
- 🚧 Build base UI shell with landing page sections and placeholder components.
- 🚧 Define shared TypeScript types and lightweight service stubs for Gemini, Excel parsing, validation, and query generation.
- 🔜 Wire hooks (`useExcelParser`, `useGemini`, `useQueryGenerator`) into the UI flow with optimistic placeholders while Gemini integration is hardened.

---

## Immediate Next Steps
1. **UI Shell:** Implement hero, workflow steps, and panels for interpretation/validation/query preview to unblock UX reviews.
2. **Type System:** Finalize `database.ts`, `excel.ts`, and `ai.ts` contracts so AI prompts and hooks share a single source of truth.
3. **Service Stubs:** Provide functional but mocked implementations for Gemini interactions (interpret, validate, generate) to enable end-to-end flow before actual API access.
4. **Sample Assets:** Drop starter Excel templates in `public/templates/` and expose download CTA in the UI.
5. **Testing Harness:** Set up Vitest + React Testing Library to cover parser utilities early (optional but recommended before Phase 2).

---

## Decisions & Notes
- **Node 18 Warning:** Tooling currently emits engine warnings because Vite 7+ prefers Node ≥20. Will monitor; upgrade local runtime when feasible.
- **API Key Handling:** Plan to keep Gemini key client-side during early prototyping, but design still accommodates server proxy if needed.
- **Design Direction:** Favor glassmorphism + radial gradients for hero; use shadcn-inspired cards for result panes.

---

## Risks & Open Questions
- **Gemini Rate Limits:** Need confirmation on expected workload to size caching/backoff strategy.
- **Data Schema Evolution:** Mission/survey schema changes will cascade through prompts and generator logic; consider JSON schema validation to de-risk.
- **File Size Constraints:** Excel parsing for >10MB files needs profiling; chunking or worker offloading may be required.

---

_Last updated: 2025-11-17_


