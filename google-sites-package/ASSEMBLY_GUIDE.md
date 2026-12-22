# Step-by-Step Google Sites Assembly Guide

> **Note:** No Google Site has been created or published automatically. Use this guide to assemble the native Google Site in your own Google account (or grant explicit browser permission if you want interactive assistance).

## 0. Personalize Once (Single Source of Financial Data)
1. Open `financial-data.json` at the project root and replace illustrative values with your own figures (or rounded estimates).
2. Run:
   ```powershell
   npm run sync-data
   ```
   This automatically updates:
   - The standalone React website (`src/data/generatedDefaults.json`)
   - All 5 Google Sheets CSV templates (`google-sites-package/templates/*.csv`)
   - All 7 numerical HTML widgets (`google-sites-package/*.html`)
   - Printable native copy tables (`google-sites-package/DATA_SNAPSHOT.md`)

## 1. Create a Blank Google Site
1. Visit [sites.google.com](https://sites.google.com) while signed into your Google account.
2. Click **Blank site**.
3. Document name: `My Money, My Future — BAMGT221 DA1`.
4. Site title: `My Money, My Future`.

## 2. Configure Theme
1. Right panel → **Themes** → **Create theme**.
2. Colours:
   - Accent / Primary: `#234D3C` (Deep Forest Green)
   - Secondary accent: `#B58B48` (Muted Brass)
   - Background: `#F8F7F2` (Warm Off-White)
   - Text: `#18251E`
3. Fonts: **Georgia** for headings, **Inter** (or **Arial / Open Sans**) for body text.

## 3. Create the 9 Native Pages (Exact Order & Titles)
| Order | Exact Page Title | Embed Widget File(s) | Suggested Height | Optional Sheets Chart |
| --- | --- | --- | --- | --- |
| 1 | `Home — My Financial Life Plan` | *(none — native overview)* | — | — |
| 2 | `My Financial Goals` | `goals-widget.html` | `440 px` | `financial-goals-template.csv` bar chart |
| 3 | `Monthly Budget and Spending Strategy` | `budget-widget.html` | `680 px` | `monthly-budget-template.csv` + `student-cost-overview-template.csv` |
| 4 | `Emergency Fund` | `emergency-fund-widget.html` | `460 px` | — |
| 5 | `Savings and Investment Plan` | `investment-widget.html` + `sip-calculator.html` | `420 px` + `560 px` | `investment-allocation-template.csv` donut |
| 6 | `Insurance Planning` | `insurance-checklist.html` | `520 px` | — |
| 7 | `My Financial Future` | `financial-roadmap.html` + `inflation-calculator.html` | `590 px` + `320 px` | — |
| 8 | `Key Reflections and Learnings` | *(optional while drafting: `reflection-editor.html`)* | `390 px` | — |
| 9 | `References and Methodology` | *(none — native references & formulas)* | — | — |

## 4. Paste Native Academic Content
- Copy the concise student-appropriate copy from `PAGE_CONTENT.md` directly into Google Sites text boxes.
- Copy your updated summary numbers from `DATA_SNAPSHOT.md`.
- **Crucial:** On Page 8 (`Key Reflections and Learnings`), paste your finalized **150–200-word reflection** directly onto the native page as visible text.

## 5. Embed Interactive HTML Widgets
For each widget:
1. Open the `.html` file in a text editor → `Ctrl+A`, `Ctrl+C`.
2. In Google Sites: **Insert** → **Embed** (`</>`) → **Embed code** tab.
3. Paste the full HTML → click **Next** → preview → click **Insert**.
4. Resize the embed box using the table heights above so visitors avoid cramped inner scrollbars.

*Iframe note:* Google Sites isolates embeds inside a sandboxed `iframe`. Local `localStorage` persistence may be unavailable inside strict sandbox/incognito contexts; every widget has been tested inside a `sandbox="allow-scripts"` iframe and falls back gracefully to in-memory state.

## 6. Optional: Embed Google Sheets Charts
1. Import CSVs from `google-sites-package/templates/` into tabs of a single Google Sheet.
2. Verify formulas recalculate properly (`GOOGLE_SHEETS_FORMULAS.md`) and format currency as `₹`.
3. Create charts → in Google Sites choose **Insert** → **Charts**.
4. Only share the Google Sheet as *Anyone with the link can view* after confirming no private personal records are inside.

## 7. Configure Viewing Permissions & Publish
1. Click **Share with others** → set **Published site** to **Public** (avoids login errors when faculty grade the link).
2. Confirm no bank numbers, phone numbers, addresses, or private family records appear anywhere.
3. Click **Publish** → choose a clean slug (e.g., `my-money-my-future-bamgt221`).

## 8. Verify in an Incognito Browser
Open the published URL in a signed-out **Incognito / Private** browser window on desktop and mobile. Confirm every page loads without login prompts, every widget calculates properly, and all charts are legible.
