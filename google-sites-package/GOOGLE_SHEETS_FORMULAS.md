# Google Sheets Formula Reference

Use these exact formulas to reproduce and inspect every calculation inside Google Sheets.

## 1. Monthly Budget (`monthly-budget-template.csv`)
- **Variance (Col F):** `=D2-E2` *(positive = under budget; negative = overspent)*
- **Total Planned Expenses:** `=SUM(D2:D9)`
- **Total Actual Expenses:** `=SUM(E2:E9)`
- **Unallocated Surplus / (Deficit):** `=E11-(E10+E12+E13)`
  *(Income minus Expenses + Savings + Investments; preserves negative deficits honestly.)*
- **Savings Rate (%):** `=IF(E11>0,(E12+E13)/E11*100,0)`

## 2. SMART Financial Goals (`financial-goals-template.csv`)
- **Remaining Funding Gap:** `=MAX(0,D2-E2)`
- **Monthly Saving (0% Return):** `=IF(G2>0,F2/G2,"Past due")`
- **Monthly Contribution with Return (end-of-month, nominal r = annual ÷ 12):**
  `=IF(G2>0,IF(H2=0,F2/G2,PMT(H2/100/12,G2,0,-(D2-E2*(1+H2/100/12)^G2))),"Past due")`
  *(Note: if `PMT` returns a negative number when saved compounding exceeds target, wrap with `MAX(0,...)`.)*

## 3. Emergency Fund (`emergency-fund-template.csv`)
- **Target Emergency Fund:** `=B2*B3`
- **Remaining Gap:** `=MAX(0,B6-B4)`
- **Percentage Funded (%):** `=IF(B6>0,MIN(100,B4/B6*100),0)`
- **Months Required:** `=IF(B7=0,0,IF(B5>0,ROUNDUP(B7/B5,0),"No schedule"))`
- **3-Month Benchmark:** `=B2*3`
- **6-Month Benchmark:** `=B2*6`

## 4. Investment Allocation (`investment-allocation-template.csv`)
- **Allocated Amount:** `=D2*C2/100`
- **Total Percentage Check:** `=SUM(C2:C5)` *(must equal `100`)*

## 5. SIP & Compound Growth (`sip-calculator.html` check in Sheets)
With `P` = initial investment, `C` = monthly SIP, `ann` = annual return (%), `n` = months, `inf` = annual inflation (%):
- **Total Contributed:** `=P + C*n`
- **Future Value (end-of-month):** `=IF(ann=0, P + C*n, P*(1+ann/100/12)^n + C*(((1+ann/100/12)^n - 1)/(ann/100/12)))`
- **Inflation-Adjusted Value:** `=FV / (1 + inf/100)^(n/12)`

## 6. Inflation Cost Escalation
- **Future Cost:** `=CurrentCost * (1 + InflationPct/100)^Years`
