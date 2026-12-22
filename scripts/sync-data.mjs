import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const data = JSON.parse(fs.readFileSync(path.join(root, 'financial-data.json'), 'utf8'));

function inr(v) {
  const sign = v < 0 ? '−' : '';
  return `${sign}₹${Math.round(Math.abs(v)).toLocaleString('en-IN')}`;
}

function monthsBetween(refStr, targetStr) {
  const ref = new Date(`${refStr}T00:00:00`);
  const tgt = new Date(`${targetStr}T00:00:00`);
  if (Number.isNaN(ref.getTime()) || Number.isNaN(tgt.getTime())) return 0;
  const diff = tgt.getTime() - ref.getTime();
  return diff <= 0 ? 0 : Math.max(0, Math.round(diff / (1000 * 60 * 60 * 24 * 30.4375)));
}

// 1. Write React single-source generated file
fs.writeFileSync(path.join(root, 'src', 'data', 'generatedDefaults.json'), JSON.stringify(data, null, 2) + '\n');

// 2. Regenerate Google Sheets CSV Templates
const tplDir = path.join(root, 'google-sites-package', 'templates');
fs.mkdirSync(tplDir, { recursive: true });

// 2a. Personal Allowance Budget CSV (₹4,000 confirmed plan)
const b = data.budget;
const expRows = b.expenses.map((e, i) => {
  const r = i + 2;
  const typeCap = e.type === 'fixed' ? 'Fixed' : 'Variable';
  const ess = e.isEssential ? 'Yes' : 'No';
  return `"${e.category}",${typeCap},${ess},${e.planned},${e.actual},=D${r}-E${r},"${e.note.replace(/"/g, '""')}"`;
});
const lastExpRow = b.expenses.length + 1;
const totalRow = lastExpRow + 1;
const incRow = totalRow + 1;
const savRow = incRow + 1;
const invRow = savRow + 1;
const budgetCsv = [
  'Category,Type,Essential,Monthly_Planned_INR,Monthly_Actual_Estimate_INR,Variance_INR,Notes',
  ...expRows,
  `TOTAL PERSONAL EXPENSES,,,=SUM(D2:D${lastExpRow}),=SUM(E2:E${lastExpRow}),=SUM(F2:F${lastExpRow}),"Range ₹1,750–₹2,350/mo (midpoint ₹2,050; 51.25% of allowance)"`,
  `Monthly Personal Allowance,,,${b.monthlyIncome},${b.monthlyIncome},,"Confirmed (₹48,000/yr)"`,
  `Target Monthly Savings (20%),,,${b.monthlySavings},${b.monthlySavings},,"₹9,600/yr (not an expense)"`,
  `Monthly Investments,,,${b.monthlyInvestments},${b.monthlyInvestments},,"Start small when financially feasible"`,
  `Unallocated Surplus,,,=D${incRow}-(D${totalRow}+D${savRow}+D${invRow}),=E${incRow}-(E${totalRow}+E${savRow}+E${invRow}),,"₹1,150/mo (₹13,800/yr; 28.75% of allowance)"`,
  `Target Savings Rate (%),,,=IF(D${incRow}>0,(D${savRow}+D${invRow})/D${incRow}*100,0),=IF(E${incRow}>0,(E${savRow}+E${invRow})/E${incRow}*100,0),,"20% stated target"`,
].join('\n') + '\n';
fs.writeFileSync(path.join(tplDir, 'monthly-budget-template.csv'), budgetCsv);

// 2b. Family-Supported & Combined Known Expenditure CSV
const sc = data.totalStudentCosts;
const scRows = sc.items.map((it, i) => `"${it.category}","${it.reportedRange}",${it.midpointMonthly},=C${i + 2}*12,"${it.basis}"`);
const scLast = sc.items.length + 1;
const studentCostCsv = [
  'Category,Reported_Range,Estimated_Monthly_INR,Annualized_INR,Funding_Or_Status',
  ...scRows,
  `TOTAL KNOWN EXPENDITURE (EXCL. HOSTEL),,=SUM(C2:C${scLast}),=SUM(D2:D${scLast}),"Known personal ₹2,050 + family-supported ₹30,500 = ₹32,550/mo (₹3,90,600/yr)"`,
  `Known Family-Supported Subtotal,,30500,366000,"College fees ₹25,000/mo + Food ₹5,500/mo (paid separately by parents)"`,
  `Personal Allowance-Funded Expenses,,2050,24600,"Range ₹1,750–₹2,350/mo (paid from ₹4,000 allowance)"`,
  `Hostel Accommodation,,Not disclosed,Not disclosed,"Paid separately by parents"`,
].join('\n') + '\n';
fs.writeFileSync(path.join(tplDir, 'student-cost-overview-template.csv'), studentCostCsv);

// 2c. Financial Goals CSV
const goalCsvRows = data.goals.map((g, i) => {
  const r = i + 2;
  const mos = monthsBetween(data.referenceDate, g.targetDate);
  const horizonLabel = g.horizon === 'short' ? 'Short (<1 yr)' : g.horizon === 'medium' ? 'Medium (1-5 yrs)' : 'Long (>5 yrs)';
  return `"${g.name.replace(/"/g, '""')}",${horizonLabel},${g.priority},${g.targetAmount},${g.currentSaved},=MAX(0,D${r}-E${r}),${g.targetDate},${mos},${g.expectedAnnualReturnPct},=IF(H${r}>0,F${r}/H${r},"Past due"),=IF(H${r}>0,IF(I${r}=0,F${r}/H${r},MAX(0,PMT(I${r}/100/12,H${r},0,-(D${r}-E${r}*(1+I${r}/100/12)^H${r})))),"Past due"),"${g.suggestedApproach.replace(/"/g, '""')}"`;
});
fs.writeFileSync(
  path.join(tplDir, 'financial-goals-template.csv'),
  ['Goal_Name,Horizon,Priority,Target_Amount_INR,Current_Saved_INR,Remaining_Gap_INR,Target_Date,Months_Remaining,Assumed_Return_Annual_Pct,Monthly_No_Return_INR,Monthly_With_Return_INR,Suggested_Approach', ...goalCsvRows].join('\n') + '\n'
);

// 2d. Emergency Fund CSV (Two-stage + savings strategies)
const em = data.emergency;
const emCsv = [
  'Stage_Or_Metric,Value,Formula_Or_Notes',
  `Stage 1 Student Target (INR),${em.studentTarget},"Confirmed target"`,
  `Assumed Starting Balance (INR),${em.existingSavings},"Existing savings NOT disclosed — ₹0 assumed for illustration"`,
  `Current Target Monthly Saving (INR),800,"20% of ₹4,000 allowance -> 32 months"`,
  `Proposed Improved Monthly Saving (INR),1500,"37.5% of ₹4,000 allowance -> 17 months (15 months faster)"`,
  `Theoretical Max Monthly Saving (INR),1950,"48.75% of ₹4,000 allowance -> 13 months (₹0 buffer)"`,
  `Stage 1 Months @ ₹800/mo,=ROUNDUP(MAX(0,B2-B3)/B4,0),"32 months"`,
  `Stage 1 Months @ ₹1,500/mo,=ROUNDUP(MAX(0,B2-B3)/B5,0),"17 months"`,
  `Stage 1 Months @ ₹1,950/mo,=ROUNDUP(MAX(0,B2-B3)/B6,0),"13 months"`,
  `Stage 2 Essential Monthly Scenario (INR),${em.essentialMonthlyExpenses},"Illustrative future living expenses"`,
  `Stage 2 Target Months,${em.targetMonths},"Confirmed post-employment preference (6 months)"`,
  `Stage 2 Professional Target (INR),=B10*B11,"Carry Stage 1 forward — do not double-count"`,
].join('\n') + '\n';
fs.writeFileSync(path.join(tplDir, 'emergency-fund-template.csv'), emCsv);

// 2e. Investment Allocation CSV
const corpus = data.sampleAllocationCorpus || 100000;
const allocRows = data.allocation.map((a, i) => {
  const r = i + 2;
  return `"${a.instrument}","${a.assetClass}",${a.percentage},${corpus},=D${r}*C${r}/100,"${a.timeHorizon}","${a.reasoning.replace(/"/g, '""')}"`;
});
const lastAllocRow = data.allocation.length + 1;
fs.writeFileSync(
  path.join(tplDir, 'investment-allocation-template.csv'),
  ['Instrument,Asset_Class,Target_Allocation_Pct,Sample_Corpus_INR,Allocated_Amount_INR,Time_Horizon,Reasoning', ...allocRows, `TOTAL,,=SUM(C2:C${lastAllocRow}),${corpus},=SUM(E2:E${lastAllocRow}),,"Illustrative educational portfolio — must total 100%"`].join('\n') + '\n'
);

// 2f. Financial Projections CSV (Age 19 -> gradAge 22 -> Age 35)
const fp = data.future;
const gradAge = fp.graduationAge ?? fp.currentAge;
const horizon = Math.max(0, fp.targetAge - fp.currentAge);
const baseAnnualExp = (fp.monthlyEssentialExpenses + fp.monthlyLifestyleExpenses) * 12;
const projRows = [];
for (let i = 0; i <= horizon; i++) {
  const r = i + 2;
  const age = fp.currentAge + i;
  const isWorking = age >= gradAge;
  const gr = (1 + fp.salaryGrowthPct / 100).toFixed(4);
  const inf = (1 + fp.expenseInflationPct / 100).toFixed(4);
  const ret = (1 + fp.expectedPortfolioReturnPct / 100).toFixed(4);
  const sr = (fp.savingsAndInvestmentRatePct / 100).toFixed(4);
  if (!isWorking) {
    projRows.push(`${i},${age},0,${fp.estimatedTakeHomeRatioPct},=C${r}*D${r}/100,0,0,${i === 0 ? fp.existingAssets : `=H${r - 1}`},${fp.existingLiabilities},=H${r}-I${r}`);
  } else if (age === gradAge) {
    projRows.push(`${i},${age},${fp.grossAnnualSalary},${fp.estimatedTakeHomeRatioPct},=C${r}*D${r}/100,${baseAnnualExp},=MIN(E${r}*${sr},MAX(0,E${r}-F${r})),=${i === 0 ? fp.existingAssets : `H${r - 1}`}*${ret}+G${r},${fp.existingLiabilities},=H${r}-I${r}`);
  } else {
    projRows.push(`${i},${age},=C${r - 1}*${gr},${fp.estimatedTakeHomeRatioPct},=C${r}*D${r}/100,=F${r - 1}*${inf},=MIN(E${r}*${sr},MAX(0,E${r}-F${r})),=H${r - 1}*${ret}+G${r},${fp.existingLiabilities},=H${r}-I${r}`);
  }
}
fs.writeFileSync(
  path.join(tplDir, 'financial-projections-template.csv'),
  ['Year_Index,Age,Annual_Compensation_INR,Take_Home_Ratio_Pct,Est_Take_Home_INR,Annual_Expenses_INR,Annual_Contribution_INR,Projected_Assets_INR,Liabilities_INR,Projected_Net_Worth_INR', ...projRows].join('\n') + '\n'
);

// 3. Patch widget default input values
function replaceAttr(html, id, attr, value) {
  const re = new RegExp(`(id="${id}"[^>]*?${attr}=")([^"]*)(")`);
  return html.replace(re, `$1${value}$3`);
}

// Budget widget (confirmed ₹4,000 personal allowance -> ₹2,050 expenses + ₹800 savings + ₹1,150 surplus)
const bwPath = path.join(root, 'google-sites-package', 'budget-widget.html');
let bw = fs.readFileSync(bwPath, 'utf8');
const bwItems = b.expenses.map((e) => ({ id: e.id, name: e.category, type: e.type === 'fixed' ? 'Fixed' : 'Variable', amount: e.actual }));
const bwObj = `var defaults = ${JSON.stringify({ income: b.monthlyIncome, savings: b.monthlySavings, investments: b.monthlyInvestments, items: bwItems })};`;
bw = bw.replace(/var defaults = \{[\s\S]*?\};\s*(?=function clone)/, bwObj + '\n      ');
bw = bw.replace(/Proposed ₹4,000 allowance plan — edit to personalize/g, 'Personal allowance plan (₹4,000/mo · ₹2,050 exp · ₹800 save · ₹1,150 buffer)');
bw = bw.replace(/mmmf_widget_budget_v[12]/g, 'mmmf_widget_budget_v3');
fs.writeFileSync(bwPath, bw);

// Goals widget
const gwPath = path.join(root, 'google-sites-package', 'goals-widget.html');
const sampleGoal = data.goals.find((g) => g.id === 'g-em-student') || data.goals[0];
if (sampleGoal) {
  let gw = fs.readFileSync(gwPath, 'utf8');
  gw = replaceAttr(gw, 'gName', 'value', sampleGoal.name);
  gw = replaceAttr(gw, 'target', 'value', sampleGoal.targetAmount);
  gw = replaceAttr(gw, 'saved', 'value', sampleGoal.currentSaved);
  gw = replaceAttr(gw, 'months', 'value', monthsBetween(data.referenceDate, sampleGoal.targetDate));
  gw = replaceAttr(gw, 'rate', 'value', sampleGoal.expectedAnnualReturnPct);
  fs.writeFileSync(gwPath, gw);
}

// Emergency widget
const ewPath = path.join(root, 'google-sites-package', 'emergency-fund-widget.html');
let ew = fs.readFileSync(ewPath, 'utf8');
ew = replaceAttr(ew, 'ess', 'value', 8333);
ew = replaceAttr(ew, 'mos', 'value', 3);
ew = replaceAttr(ew, 'ex', 'value', 0);
ew = replaceAttr(ew, 'con', 'value', 800);
ew = ew.replace(/mmmf_widget_em_v[12]/g, 'mmmf_widget_em_v3');
fs.writeFileSync(ewPath, ew);

// Investment widget
const iwPath = path.join(root, 'google-sites-package', 'investment-widget.html');
let iw = fs.readFileSync(iwPath, 'utf8');
iw = replaceAttr(iw, 'corpus', 'value', corpus);
data.allocation.slice(0, 4).forEach((a, idx) => { iw = replaceAttr(iw, `p${idx}`, 'value', a.percentage); });
fs.writeFileSync(iwPath, iw);

// SIP widget
const swPath = path.join(root, 'google-sites-package', 'sip-calculator.html');
let sw = fs.readFileSync(swPath, 'utf8');
sw = replaceAttr(sw, 'p', 'value', data.sip.initialInvestment);
sw = replaceAttr(sw, 'c', 'value', data.sip.monthlyContribution);
sw = replaceAttr(sw, 'r', 'value', data.sip.annualReturnPct);
sw = replaceAttr(sw, 'y', 'value', data.sip.years);
sw = replaceAttr(sw, 'inf', 'value', data.sip.inflationPct);
fs.writeFileSync(swPath, sw);

// Inflation widget
const infPath = path.join(root, 'google-sites-package', 'inflation-calculator.html');
let infHtml = fs.readFileSync(infPath, 'utf8');
infHtml = replaceAttr(infHtml, 'cost', 'value', data.inflation.currentCost);
infHtml = replaceAttr(infHtml, 'rate', 'value', data.inflation.inflationRatePct);
infHtml = replaceAttr(infHtml, 'yrs', 'value', data.inflation.years);
fs.writeFileSync(infPath, infHtml);

// Financial Roadmap widget
const frPath = path.join(root, 'google-sites-package', 'financial-roadmap.html');
let frHtml = fs.readFileSync(frPath, 'utf8');
frHtml = replaceAttr(frHtml, 'gradAge', 'value', gradAge);
frHtml = replaceAttr(frHtml, 'gross', 'value', fp.grossAnnualSalary);
frHtml = replaceAttr(frHtml, 'ratio', 'value', fp.estimatedTakeHomeRatioPct);
frHtml = replaceAttr(frHtml, 'growth', 'value', fp.salaryGrowthPct);
frHtml = replaceAttr(frHtml, 'exp', 'value', fp.monthlyEssentialExpenses + fp.monthlyLifestyleExpenses);
frHtml = replaceAttr(frHtml, 'infl', 'value', fp.expenseInflationPct);
frHtml = replaceAttr(frHtml, 'save', 'value', fp.savingsAndInvestmentRatePct);
frHtml = replaceAttr(frHtml, 'ret', 'value', fp.expectedPortfolioReturnPct);
frHtml = replaceAttr(frHtml, 'assets', 'value', fp.existingAssets);
fs.writeFileSync(frPath, frHtml);

// 4. Write DATA_SNAPSHOT.md
const personalSum = b.expenses.reduce((s, e) => s + e.actual, 0);
const surplus = b.monthlyIncome - (personalSum + b.monthlySavings + b.monthlyInvestments);
const snapshot = [
  '# Synchronized Data Snapshot — Viransh Jain (Generated from `financial-data.json`)',
  '',
  `**Student:** ${data.studentProfile.name} (Age ${data.studentProfile.age}, ${data.studentProfile.livingArrangement}) | **Reference Date:** ${data.referenceDate}`,
  '',
  '## 1. Personal Allowance Budget (Confirmed Structure, Midpoint Estimates)',
  '| Metric | Monthly | Annual | % of Allowance |',
  '| --- | ---: | ---: | ---: |',
  `| Personal Allowance | ${inr(b.monthlyIncome)} | ${inr(b.monthlyIncome * 12)} | 100.00% |`,
  `| Personal Expenses (range ₹1,750–₹2,350/mo) | ${inr(personalSum)} | ${inr(personalSum * 12)} | ${((personalSum / b.monthlyIncome) * 100).toFixed(2)}% |`,
  `| Target Savings | ${inr(b.monthlySavings)} | ${inr(b.monthlySavings * 12)} | ${((b.monthlySavings / b.monthlyIncome) * 100).toFixed(2)}% |`,
  `| Unallocated Surplus | ${inr(surplus)} | ${inr(surplus * 12)} | ${((surplus / b.monthlyIncome) * 100).toFixed(2)}% |`,
  '',
  '## 2. Family-Supported Expenditure (Paid Separately by Parents)',
  '| Category | Monthly Equivalent | Annual Amount | Notes |',
  '| --- | ---: | ---: | --- |',
  '| College Fees | ₹25,000 | ₹3,00,000 | Paid separately by parents |',
  '| Food Expenses | ₹5,500 | ₹66,000 | Approx., paid separately by parents |',
  '| Hostel Accommodation | Not disclosed | Not disclosed | Paid separately by parents |',
  '| **Known Family-Supported Total** | **₹30,500** | **₹3,66,000** | Excludes undisclosed hostel charges |',
  '| **Total Known Personal + Family-Supported** | **₹32,550** | **₹3,90,600** | Excludes undisclosed hostel charges |',
  '',
  '## 3. Savings Strategy Comparison (Allowance = ₹4,000, Expenses = ₹2,050)',
  '| Strategy | Savings/mo | Buffer/mo | Savings Rate | Annual Savings | Months to ₹25,000 |',
  '| --- | ---: | ---: | ---: | ---: | ---: |',
  ...data.savingsStrategies.map((s) => `| ${s.label} | ${inr(s.savings)} | ${inr(s.buffer)} | ${s.savingsRatePct}% | ${inr(s.annualSavings)} | ${s.monthsTo25k} months |`),
  '',
  '## 4. Career Compensation Scenarios (CTC vs. Gross Unspecified Assumption)',
  '| Scenario | Annual Assumption | Monthly Gross Equiv. | Est. Take-Home (80% editable) |',
  '| --- | ---: | ---: | ---: |',
  ...data.salaryScenarios.map((s) => `| ${s.label} | ${inr(s.annualCompensation)} | ${inr(s.annualCompensation / 12)} | ${inr((s.annualCompensation * 0.8) / 12)}/mo |`),
  '',
].join('\n');
fs.writeFileSync(path.join(root, 'google-sites-package', 'DATA_SNAPSHOT.md'), snapshot);

console.log('SYNC_OK: corrected allowance (₹2,050 + ₹800 + ₹1,150 = ₹4,000) & family-supported separation synced everywhere');
