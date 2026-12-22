# Financial Methodology & Conventions

## 1. Monthly Budget Accounting
$$\text{Income} = \text{Expenses} + \text{Savings} + \text{Investments} + \text{Unallocated Surplus}$$
- Savings and investments are separated from consumption expenses so they are never double-counted.
- When `Expenses + Savings + Investments > Income`, **Unallocated Surplus** displays honestly as a negative deficit.
- **Savings Rate (%)** = `(Monthly Savings + Monthly Investments) / Monthly Income × 100`. Undefined (`—`) when income is `₹0`.

## 2. SMART Financial Goals
- **Remaining Gap** = `max(0, Target − Current Saved)`
- **Months Remaining** = difference between reference date and target date in average Gregorian months (`30.4375` days/month). Past-due dates flag an error instead of dividing by zero.
- **Pure Saving (0% Return)** = `Remaining Gap / Months Remaining`
- **With Assumed Annual Return ($R$):** Nominal monthly rate $r = R / 1200$.
  $$\text{PMT} = \frac{\text{Target} - \text{Current Saved}(1+r)^n}{\frac{(1+r)^n - 1}{r}}$$
  Handled separately as pure saving when $|r| < 10^{-10}$.

## 3. Emergency Fund
$$\text{Target Emergency Fund} = \text{Essential Monthly Expenses} \times \text{Target Months}$$
- Compares 3-month (student reference) and 6-month (early-career reference) reserves.
- Months required = `Remaining Gap / Monthly Contribution` (excludes interest earned; handles `₹0` contribution safely).

## 4. Portfolio Allocation Validation
- User-entered percentages are **never silently normalized**.
- Any total other than `100%` (tolerance `±0.01%`) or any value outside `[0, 100]` triggers a clear warning banner.

## 5. Compound Growth & SIP (End-of-Month Contributions)
Consistent convention across React app, standalone HTML widgets, Google Sheets formulas, and verification scripts: **nominal annual rate divided by 12 monthly compounding periods**, $r = \text{Annual Return (\%)} / 100 / 12$, $n = \text{Years} \times 12$.
- For $r \neq 0$:
  $$FV = P(1+r)^n + C\left(\frac{(1+r)^n - 1}{r}\right)$$
- For $r = 0$: $FV = P + C \cdot n$
- **Inflation-Adjusted Value:** $FV_{\text{real}} = FV / (1 + i)^{n/12}$
- **Reconciled Reference Check (`P=₹25,000, C=₹5,000/mo, 10% p.a., 15 yrs, 6% infl.`):**
  - *Nominal monthly (`r = 0.10/12`):* **FV = ₹21,83,699.72 (`₹21,83,700`)**, **Real = ₹9,11,181.60 (`₹9,11,182`)** (used everywhere in this project).
  - *Effective annual (`r = 1.10^(1/12) − 1`, comparison only):* FV = ₹20,96,651.05, Real = ₹8,74,859.23.

## 6. Inflation Cost Escalation
$$\text{Future Cost} = \text{Current Cost} \times (1 + \text{Inflation Rate})^{\text{Years}}$$

## 7. Future Roadmap (Age 19 → Editable Graduation Age 22 → Age 35)
- Ages before the editable `graduationAge` show `₹0` salary and `₹0` annual employment contributions.
- Separates **Annual Compensation Expectation** (CTC vs. gross unspecified) from an editable **Estimated Take-Home Ratio (%)**—no statutory future tax regime is fabricated.
- Annual contributions target `takeHome × savingsRate`, capped at `max(0, takeHome − expenses)`.
- All projections retain full floating-point precision internally; rounding occurs strictly at display time (`en-IN` format).
