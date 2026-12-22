# Test & Verification Report — Final Personalized Build

**Project:** My Money, My Future — Viransh Jain (BAMGT221 Digital Assignment 1, Option 5)  
**Updated:** 22 December 2026

## 1. Automated Unit Tests (`npm test`)
- **Runner:** Vitest v2.1.9
- **Result:** **PASS — 30 / 30 tests passed (2 test files, 0 failures)**
  - `tests/calculations.test.ts` (25 tests) — includes regression tests for:
    - Personal allowance accounting identity (`₹3,050 + ₹800 + ₹0 + ₹150 = ₹4,000`, savings rate `20.0%`)
    - Overall student costs (`₹32,550/mo`, `₹3,90,600/yr`, `₹28,550` not covered by allowance)
    - Stage 1 Emergency Fund `₹25,000` sensitivity (`₹500→50`, `₹800→32`, `₹1,000→25`, `₹1,500→17`, `₹2,000→13` months) and 12-month need (`₹2,083.33/mo`)
    - Stage 2 Professional Reserve (`6 × ₹25,000 = ₹1,50,000`)
    - Reconciled SIP nominal monthly example (`P=₹25,000, C=₹5,000/mo, 10% p.a., 15 yrs` → `FV=₹21,83,699.72`, `Real@6%=₹9,11,181.60`)
    - Age 19 → editable Graduation Age 22 → Age 35 roadmap (`₹0` salary at ages 19–21, `₹14L` starting at age 22)
    - All edge cases (zero income/expenses, deficits unclamped, past-due/funded goals, non-100% allocations, zero/negative SIP returns, zero duration, `NaN`/bounds safety)
  - `tests/format.test.ts` (5 tests) — `en-IN` lakh/crore grouping, compact INR, word counter, duration formatter, safe parser.

## 2. Independent Math & SIP Reconciliation (`submission-evidence/verified-calculations.md`)
- **Nominal monthly convention (`r = 0.10 / 12 = 0.0083333333`, `n = 180`, end-of-month):** **FV = ₹21,83,699.72 (`₹21,83,700`)**, **Real @ 6% = ₹9,11,181.60 (`₹9,11,182`)** — used consistently across React app, HTML widgets, Google Sheets CSVs, and verification scripts.
- *Comparison only — Effective annual convention (`r = 1.10^(1/12) − 1 = 0.0079741404`):* FV = `₹20,96,651.05`, Real = `₹8,74,859.23`.
- View A Student Costs: `₹32,550/mo` (`₹3,90,600/yr`), allowance `₹4,000`, not covered `₹28,550/mo` (NOT debt).
- View B Allowance Plan: `₹4,000` allowance → `₹800` (20% target saving) + `₹3,050` proposed spending + `₹150` buffer.
- Future Roadmap (Age 19 → Grad 22 → Age 35, Base `₹14L` @ 80% take-home): Contributions `₹67.80 L`, Projected Nominal Net Worth `₹1.20 Cr` (`₹1,20,44,266`), Annual Expenses at 35 `₹10.24 L`.

## 3. Sync, TypeScript & Production Build
- **`npm run sync-data`:** **PASS** (`generatedDefaults.json`, 6 CSVs, 7 numerical widgets, `DATA_SNAPSHOT.md`).
- **`npm run typecheck` (`tsc --noEmit`):** **PASS — 0 errors**.
- **`npm run build`:** **PASS** (`dist/index.html` 1.08 kB, `dist/assets/index-BZyHAUYz.css` 23.89 kB, `dist/assets/index-T0J5qIsW.js` 742.28 kB / gzip 205.27 kB).
- **Stale value audit:** Zero stale `₹15,000` monthly income, `₹9,000` existing emergency savings, `currentAge: 21`, or `Development Laptop` placeholders remain.

## 4. Real Browser & Sandboxed Widget Verification (`playwright-core` + Microsoft Edge)
- **Console errors:** `0` | **Page runtime errors:** `0`
- **App interactive checks:** **13 / 13 PASS** (including Viransh personalized Home KPIs, Goals add/delete, Budget deficit alert & reset, Emergency zero contribution, Investments non-100% honest warning, SIP `0%`, Insurance checklist, Future scenarios & inflation, Reflections live counter, Save → Refresh persistence, 8 verified reference links).
- **Responsive overflow (`scrollWidth - innerWidth`):** `0px` across `375px`, `768px`, `1024px`, and `1440px`.
- **Sandboxed `<iframe sandbox="allow-scripts">` widgets:** **9 / 9 PASS**, 0 unexpected errors (`budget-widget.html`, `goals-widget.html`, `emergency-fund-widget.html`, `investment-widget.html`, `sip-calculator.html`, `inflation-calculator.html`, `financial-roadmap.html`, `insurance-checklist.html`, `reflection-editor.html`).
- **Updated screenshots visually inspected:** `desktop-1440-home.png`, `desktop-1440-budget.png`, `desktop-1440-emergency.png`, `desktop-1440-future.png` in `submission-evidence/screenshots/`.

## 5. Remaining Manual Requirements Before Submission
- Clarify the 3 pending accounting questions (academic fee vs recurring, which expenses come from `₹4,000`, CTC vs gross).
- Write authentic **150–200-word** *Key Reflections and Learnings*.
- Create, populate, verify in Incognito, and publish the native Google Site before **10 January 2027**.
