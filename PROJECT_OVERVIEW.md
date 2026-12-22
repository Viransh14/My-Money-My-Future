# Project Overview

## Academic Objective
Prepare a complete, authentic, and technically polished submission for **BAMGT221 — Personal Wealth Management, Digital Assignment 1 (Option 5: Google Site – My Financial Life Plan)** due **10 January 2027**.

## Narrative
*My Money, My Future* follows an engineering student's realistic financial transition from undergraduate life at VIT Chennai to first employment, building liquidity and insurance protection, exploring entrepreneurship/online business ventures, and compounding toward long-term financial independence.

## Architecture Summary
- **Standalone Web App (`src/`):** Deployable static SPA (9 navigable sections via hash routing, live-synchronized React state, optional browser-local persistence, print-friendly summary).
- **Calculation Layer (`src/lib/calculations.ts`):** Pure TypeScript functions verified by 27 automated Vitest tests.
- **Google Sites Integration Package (`google-sites-package/`):** 9 standalone HTML/CSS/JS widgets that work inside Google Sites' sandboxed `Embed Code` iframes without React, build tools, or parent-window access.
- **Spreadsheet Templates (`google-sites-package/templates/`):** 5 CSV files with working Excel/Google Sheets formulas.

## Aesthetic Direction
Premium editorial personal finance palette: warm off-white canvas (`#F8F7F2`), pure white cards (`#FFFFFF`), deep charcoal-green text (`#18251E`), forest green primary accent (`#234D3C`), muted brass secondary accent (`#B58B48`), subtle hairline borders (`#E1E5DE`), Georgia serif display headings, clean sans-serif body typography, and tabular numerals across all currency tables.
