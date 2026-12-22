# AGENTS.md — Repository Conventions

## Purpose
Academic personal finance project (**My Money, My Future**) for VIT Chennai BAMGT221 Digital Assignment 1 (Assignment 5 — Google Site).

## Tech Stack
- Vite 6 + React 18 + TypeScript 5 (strict)
- Tailwind CSS 3 (editorial design tokens in `tailwind.config.js`)
- Recharts 2 for data visualizations
- Lucide React for icons
- Vitest 2 for unit tests

## Commands
- `npm test` — unit tests (`tests/*.test.ts`)
- `npm run typecheck` — `tsc --noEmit`
- `npm run build` — `tsc --noEmit && vite build`

## Critical Guardrails
1. **No fabricated personal data:** Keep illustrative defaults clearly labelled; never invent personal income, family finances, existing insurance, or personal reflection anecdotes.
2. **Pure financial math:** Keep all formulas in `src/lib/calculations.ts`. Maintain edge-case safety (zero income, deficits, zero contribution, zero return, negative returns, allocations != 100%, past goal dates). Never silently normalize invalid allocations or clamp negative budget surpluses.
3. **Indian Rupee formatting:** Always use `en-IN` lakh/crore grouping (`₹1,00,000`).
4. **No backend / no tracking:** All calculations stay strictly local in the browser; `localStorage` is optional with safe iframe fallbacks.
5. **Dual deliverable parity:** Changes to formulas should be reflected in `google-sites-package/*.html` and `google-sites-package/GOOGLE_SHEETS_FORMULAS.md`.
6. **Verified references only:** Do not invent citations, interest rates, or statutory tax rules.
