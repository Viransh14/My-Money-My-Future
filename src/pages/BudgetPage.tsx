import React, { useMemo, useState } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DEFAULT_APP_STATE, EXPENSE_RANGE, SAVINGS_STRATEGIES, STUDENT_STATEMENTS, TOTAL_STUDENT_COSTS } from '../data/defaultData';
import { calculateBudgetSummary } from '../lib/calculations';
import { formatINR, formatPct } from '../lib/format';
import type { BudgetState } from '../types/finance';
import { MetricCard, NumberField, PageHeader } from '../components/ui/SectionPrimitives';

interface BudgetPageProps {
  budget: BudgetState;
  isIllustrative: boolean;
  onChange: (budget: BudgetState) => void;
}

const PIE_COLORS = ['#234D3C', '#3A6F58', '#B58B48', '#7A9A8B', '#C9A262', '#526058', '#8FA398', '#9E3A34'];

export const BudgetPage: React.FC<BudgetPageProps> = ({ budget, isIllustrative, onChange }) => {
  const [showTableAlt, setShowTableAlt] = useState(false);
  const summary = useMemo(() => calculateBudgetSummary(budget), [budget]);

  const donutData = budget.expenses
    .filter((e) => e.actual > 0)
    .map((e) => ({ name: e.category, value: Math.max(0, e.actual) }));

  const incomeCompareData = [
    {
      name: 'Monthly Flow',
      Income: summary.monthlyIncome,
      Expenses: summary.totalActualExpenses,
      Savings: summary.monthlySavings,
      Investments: summary.monthlyInvestments,
    },
  ];

  const updateExpense = (id: string, field: 'planned' | 'actual', value: number) => {
    onChange({
      ...budget,
      expenses: budget.expenses.map((item) =>
        item.id === id ? { ...item, [field]: Math.max(0, value) } : item
      ),
    });
  };

  const resetBudget = () => {
    onChange(DEFAULT_APP_STATE.budget);
  };

  const totalKnownMonthly = TOTAL_STUDENT_COSTS.items.reduce((s, it) => s + it.midpointMonthly, 0);
  const totalKnownAnnual = totalKnownMonthly * 12;
  const familyKnownMonthly = 30500;
  const familyKnownAnnual = 366000;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Cash Flow & Budgeting"
        title="Monthly Budget & Spending Strategy"
        description="Personal allowance (₹4,000/mo) is strictly separated from expenses paid separately by parents (college fees ₹3,00,000/yr, food ~₹5,500/mo, and undisclosed hostel charges). Family-paid expenses are never counted against personal allowance."
        isIllustrative={isIllustrative}
      />

      {/* Personal Allowance Summary Banner */}
      <section className="editorial-card p-6 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-forest">Personal Allowance Breakdown</span>
            <h2 className="text-xl font-serif text-ink mt-0.5">₹4,000 = ₹2,050 + ₹800 + ₹1,150</h2>
          </div>
          <span className="illustrative-badge">Expense range: {formatINR(EXPENSE_RANGE.min)}–{formatINR(EXPENSE_RANGE.max)}/mo</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="rounded-input border border-rule bg-canvas p-3.5">
            <span className="text-muted block">Personal Allowance</span>
            <span className="font-serif text-xl text-ink tabular-nums mt-0.5 block">₹4,000/mo</span>
            <span className="text-[11px] text-muted">₹48,000/year (100%)</span>
          </div>
          <div className="rounded-input border border-rule bg-canvas p-3.5">
            <span className="text-muted block">Personal Expenses (Midpoint)</span>
            <span className="font-serif text-xl text-ink tabular-nums mt-0.5 block">₹2,050/mo</span>
            <span className="text-[11px] text-muted">₹24,600/year (51.25%)</span>
          </div>
          <div className="rounded-input border border-rule bg-canvas p-3.5">
            <span className="text-muted block">Target Savings</span>
            <span className="font-serif text-xl text-forest tabular-nums mt-0.5 block">₹800/mo</span>
            <span className="text-[11px] text-muted">₹9,600/year (20.00%)</span>
          </div>
          <div className="rounded-input border border-rule bg-canvas p-3.5">
            <span className="text-muted block">Unallocated Surplus</span>
            <span className="font-serif text-xl text-gain tabular-nums mt-0.5 block">₹1,150/mo</span>
            <span className="text-[11px] text-muted">₹13,800/year (28.75%)</span>
          </div>
        </div>
      </section>

      {/* Savings Strategy Comparison */}
      <section className="editorial-card p-6 space-y-3">
        <div>
          <h2 className="text-lg font-serif text-ink">Savings Strategy Comparison (₹4,000 Allowance, ₹2,050 Expenses)</h2>
          <p className="text-xs text-muted mt-0.5">
            Distinguishes stated target, proposed improvement, and theoretical maximum — none claimed as verified historical savings.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-sm border-collapse min-w-[600px]">
            <thead>
              <tr className="border-b border-rule text-left text-muted">
                <th className="py-2 pr-3 font-medium">Strategy</th>
                <th className="py-2 px-2 font-medium text-right">Expenses</th>
                <th className="py-2 px-2 font-medium text-right">Savings / mo</th>
                <th className="py-2 px-2 font-medium text-right">Buffer / mo</th>
                <th className="py-2 px-2 font-medium text-right">Rate</th>
                <th className="py-2 px-2 font-medium text-right">Annual</th>
                <th className="py-2 pl-2 font-medium text-right">To ₹25,000</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule tabular-nums">
              {SAVINGS_STRATEGIES.map((st) => (
                <tr key={st.id} className={st.id === 'improved' ? 'bg-forest-tint/50' : ''}>
                  <td className="py-2.5 pr-3">
                    <span className="font-medium text-ink block">{st.label}</span>
                    <span className="text-[11px] text-muted">{st.note}</span>
                  </td>
                  <td className="py-2.5 px-2 text-right">{formatINR(st.expenses)}</td>
                  <td className="py-2.5 px-2 text-right font-medium text-forest">{formatINR(st.savings)}</td>
                  <td className="py-2.5 px-2 text-right">{formatINR(st.buffer)}</td>
                  <td className="py-2.5 px-2 text-right">{st.savingsRatePct}%</td>
                  <td className="py-2.5 px-2 text-right">{formatINR(st.annualSavings)}</td>
                  <td className="py-2.5 pl-2 text-right font-medium text-ink">{st.monthsTo25k} mos</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-[11px] text-muted">
          Moving from the stated ₹800/month target to the proposed ₹1,500/month strategy reduces the ₹25,000 emergency fund accumulation period from 32 months to 17 months — <strong>15 months faster</strong>.
        </p>
      </section>

      {/* Separate Family-Supported Expenditure */}
      <section className="editorial-card p-6 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-brass">Family-Supported Expenditure (Paid Separately by Parents)</span>
            <h2 className="text-lg font-serif text-ink mt-0.5">Not Counted Against Personal Allowance</h2>
          </div>
          <span className="text-xs text-muted">Hostel charges excluded (not disclosed)</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse min-w-[520px]">
            <thead>
              <tr className="border-b border-rule text-left text-muted">
                <th className="py-2 pr-3 font-medium">Category</th>
                <th className="py-2 px-2 font-medium text-right">Monthly Equiv.</th>
                <th className="py-2 px-2 font-medium text-right">Annual Amount</th>
                <th className="py-2 pl-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule tabular-nums">
              {TOTAL_STUDENT_COSTS.familySupported.map((it) => (
                <tr key={it.id}>
                  <td className="py-2 pr-3 font-medium text-ink">{it.category}</td>
                  <td className="py-2 px-2 text-right">{it.monthlyEquivalent === null ? 'Not disclosed' : formatINR(it.monthlyEquivalent)}</td>
                  <td className="py-2 px-2 text-right">{it.annualAmount === null ? 'Not disclosed' : formatINR(it.annualAmount)}</td>
                  <td className="py-2 pl-2 text-muted">{it.status}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t border-rule font-medium tabular-nums text-ink">
                <td className="pt-2.5 pr-3">Known Family-Supported Total</td>
                <td className="pt-2.5 px-2 text-right">{formatINR(familyKnownMonthly)}</td>
                <td className="pt-2.5 px-2 text-right">{formatINR(familyKnownAnnual)}</td>
                <td className="pt-2.5 pl-2 text-[11px] text-muted">Excludes undisclosed hostel charges</td>
              </tr>
              <tr className="font-medium tabular-nums text-forest">
                <td className="pt-1.5 pr-3">Total Known Personal + Family-Supported</td>
                <td className="pt-1.5 px-2 text-right">{formatINR(totalKnownMonthly)}</td>
                <td className="pt-1.5 px-2 text-right">{formatINR(totalKnownAnnual)}</td>
                <td className="pt-1.5 pl-2 text-[11px] text-muted">₹2,050 + ₹30,500 (excl. hostel)</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      {/* Editable Calculator Section */}
      <div className="pt-2 border-t border-rule">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-forest">Interactive Personal Allowance Editor</span>
        <h2 className="text-2xl font-serif text-ink mt-0.5">Customize Your ₹4,000 Allowance Plan</h2>
        <p className="text-xs sm:text-sm text-muted mt-1 max-w-3xl">
          Provisionally treats transport, travel, and miscellaneous expenses as allowance-funded. Accounting identity:{' '}
          <code className="bg-surface border border-rule px-1 rounded text-ink">Income = Expenses + Savings + Investments + Unallocated Surplus</code>.
        </p>
      </div>

      {/* Deficit Alert */}
      {summary.isDeficit && (
        <div
          role="alert"
          className="rounded-card border border-loss/40 bg-loss-tint p-4 flex items-start gap-3 text-sm text-loss"
        >
          <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-semibold">
              Monthly Deficit of {formatINR(Math.abs(summary.unallocatedSurplus))}
            </p>
            <p className="text-xs mt-1 text-loss/90">
              Your total actual expenses plus planned savings and investments ({formatINR(summary.totalAllocatedOutflows)})
              exceed your entered monthly income ({formatINR(summary.monthlyIncome)}). This deficit is shown honestly rather than clamped to zero.
            </p>
          </div>
        </div>
      )}

      {/* Core Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label="Monthly Income / Allowance"
          value={formatINR(summary.monthlyIncome)}
          subtext={`Planned outflows: ${formatINR(summary.totalPlannedExpenses + summary.monthlySavings + summary.monthlyInvestments)}`}
        />
        <MetricCard
          label="Total Actual Expenses"
          value={formatINR(summary.totalActualExpenses)}
          subtext={`Fixed ${formatINR(summary.fixedActual)} · Variable ${formatINR(summary.variableActual)}`}
        />
        <MetricCard
          label="Monthly Savings Rate"
          value={summary.savingsRatePct === null ? '—' : formatPct(summary.savingsRatePct)}
          subtext={`Savings ${formatINR(summary.monthlySavings)} + Investments ${formatINR(summary.monthlyInvestments)}`}
          tone={summary.savingsRatePct !== null && summary.savingsRatePct >= 20 ? 'positive' : 'default'}
        />
        <MetricCard
          label={summary.isDeficit ? 'Budget Deficit' : 'Unallocated Surplus'}
          value={formatINR(summary.unallocatedSurplus)}
          subtext="Income − (Expenses + Savings + Investments)"
          tone={summary.isDeficit ? 'negative' : 'positive'}
        />
      </div>

      {/* Top Controls: Income, Savings, Investments */}
      <section className="editorial-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-lg font-serif text-ink">Income & Wealth-Building Inputs</h2>
          <button type="button" onClick={resetBudget} className="btn-secondary text-xs py-1.5 px-3">
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset Budget
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <NumberField
            id="budget-income"
            label="Monthly Income / Allowance (₹)"
            value={budget.monthlyIncome}
            onChange={(v) => onChange({ ...budget, monthlyIncome: Math.max(0, v) })}
            min={0}
            step={500}
            prefix="₹"
          />
          <NumberField
            id="budget-savings"
            label="Monthly Cash Savings (₹)"
            value={budget.monthlySavings}
            onChange={(v) => onChange({ ...budget, monthlySavings: Math.max(0, v) })}
            min={0}
            step={250}
            prefix="₹"
            helper="Emergency reserve, RD, or near-term goal saving"
          />
          <NumberField
            id="budget-investments"
            label="Monthly Investments (₹)"
            value={budget.monthlyInvestments}
            onChange={(v) => onChange({ ...budget, monthlyInvestments: Math.max(0, v) })}
            min={0}
            step={250}
            prefix="₹"
            helper="Long-term SIPs or diversified investments"
          />
        </div>
      </section>

      {/* Charts */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="editorial-card p-6">
          <h2 className="text-lg font-serif text-ink">Income vs. Outflow Allocation</h2>
          <p className="text-xs text-muted mb-4">Comparison in Indian Rupees (₹)</p>
          <div className="h-64 w-full" aria-label="Bar chart comparing monthly income against expenses, savings, and investments">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={incomeCompareData} margin={{ top: 10, right: 12, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E1E5DE" />
                <XAxis dataKey="name" tick={{ fill: '#626B64', fontSize: 12 }} />
                <YAxis tickFormatter={(v: number) => `₹${(v / 1000).toFixed(0)}k`} tick={{ fill: '#626B64', fontSize: 11 }} />
                <Tooltip formatter={(val: number) => formatINR(val)} contentStyle={{ borderRadius: 6, borderColor: '#E1E5DE', fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar isAnimationActive={false} dataKey="Income" fill="#18251E" radius={[4, 4, 0, 0]} />
                <Bar isAnimationActive={false} dataKey="Expenses" fill="#B58B48" radius={[4, 4, 0, 0]} />
                <Bar isAnimationActive={false} dataKey="Savings" fill="#234D3C" radius={[4, 4, 0, 0]} />
                <Bar isAnimationActive={false} dataKey="Investments" fill="#6F9483" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="editorial-card p-6">
          <div className="flex items-start justify-between gap-2 mb-4">
            <div>
              <h2 className="text-lg font-serif text-ink">Actual Expense Breakdown</h2>
              <p className="text-xs text-muted">Share of total actual expenditure</p>
            </div>
            <button
              type="button"
              onClick={() => setShowTableAlt((v) => !v)}
              className="text-xs text-forest underline underline-offset-2"
            >
              {showTableAlt ? 'Chart' : 'Table'}
            </button>
          </div>
          {showTableAlt ? (
            <ul className="divide-y divide-rule text-xs sm:text-sm max-h-64 overflow-y-auto">
              {budget.expenses.map((item) => {
                const share = summary.totalActualExpenses > 0 ? (item.actual / summary.totalActualExpenses) * 100 : 0;
                return (
                  <li key={item.id} className="py-2 flex justify-between tabular-nums">
                    <span className="text-ink">{item.category}</span>
                    <span className="text-muted">
                      {formatINR(item.actual)} ({formatPct(share)})
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : donutData.length === 0 ? (
            <p className="text-sm text-muted py-16 text-center">No actual expenses entered yet.</p>
          ) : (
            <div className="h-64 w-full" aria-label="Donut chart of actual monthly expenses by category">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    isAnimationActive={false}
                    data={donutData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={86}
                    paddingAngle={2}
                  >
                    {donutData.map((entry, idx) => (
                      <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val: number) => formatINR(val)} contentStyle={{ borderRadius: 6, borderColor: '#E1E5DE', fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </section>

      {/* Editable Category Table */}
      <section className="editorial-card p-6">
        <h2 className="text-lg font-serif text-ink mb-1">Category-Wise Planned vs. Actual Table</h2>
        <p className="text-xs text-muted mb-4">
          Edit planned or actual figures to test how daily choices affect your monthly surplus.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-sm border-collapse min-w-[640px]">
            <thead>
              <tr className="border-b border-rule text-left text-muted">
                <th className="py-2.5 pr-3 font-medium">Category</th>
                <th className="py-2.5 px-2 font-medium">Type</th>
                <th className="py-2.5 px-2 font-medium">Need/Want</th>
                <th className="py-2.5 px-2 font-medium text-right">Planned (₹)</th>
                <th className="py-2.5 px-2 font-medium text-right">Actual (₹)</th>
                <th className="py-2.5 pl-2 font-medium text-right">Variance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule">
              {budget.expenses.map((item) => {
                const variance = item.planned - item.actual; // positive means under budget
                return (
                  <tr key={item.id}>
                    <td className="py-2.5 pr-3">
                      <span className="font-medium text-ink block">{item.category}</span>
                      <span className="text-[11px] text-muted">{item.note}</span>
                    </td>
                    <td className="py-2.5 px-2 capitalize text-muted">{item.type}</td>
                    <td className="py-2.5 px-2">
                      <span
                        className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-medium ${
                          item.isEssential ? 'bg-forest-tint text-forest' : 'bg-brass-tint text-[#7A5B26]'
                        }`}
                      >
                        {item.isEssential ? 'Essential' : 'Discretionary'}
                      </span>
                    </td>
                    <td className="py-2.5 px-2 text-right">
                      <input
                        type="number"
                        min={0}
                        step={100}
                        aria-label={`Planned ${item.category}`}
                        value={item.planned}
                        onChange={(e) => updateExpense(item.id, 'planned', Number(e.target.value) || 0)}
                        className="field-input w-28 ml-auto text-right py-1 px-2 text-xs tabular-nums"
                      />
                    </td>
                    <td className="py-2.5 px-2 text-right">
                      <input
                        type="number"
                        min={0}
                        step={100}
                        aria-label={`Actual ${item.category}`}
                        value={item.actual}
                        onChange={(e) => updateExpense(item.id, 'actual', Number(e.target.value) || 0)}
                        className="field-input w-28 ml-auto text-right py-1 px-2 text-xs tabular-nums"
                      />
                    </td>
                    <td
                      className={`py-2.5 pl-2 text-right font-medium tabular-nums ${
                        variance < 0 ? 'text-loss' : variance > 0 ? 'text-gain' : 'text-muted'
                      }`}
                    >
                      {variance < 0 ? `Over ${formatINR(Math.abs(variance))}` : variance > 0 ? `Under ${formatINR(variance)}` : 'On target'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-rule font-medium text-ink tabular-nums">
                <td className="pt-3 pr-3" colSpan={3}>Total Expenses</td>
                <td className="pt-3 px-2 text-right">{formatINR(summary.totalPlannedExpenses)}</td>
                <td className="pt-3 px-2 text-right">{formatINR(summary.totalActualExpenses)}</td>
                <td className="pt-3 pl-2 text-right">
                  {formatINR(summary.totalPlannedExpenses - summary.totalActualExpenses)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      {/* 50/30/20 Adaptation + Live Observations */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="editorial-card p-6">
          <h2 className="text-lg font-serif text-ink mb-2">Adapting the 50/30/20 Rule for a Hostel Student</h2>
          <p className="text-xs sm:text-sm text-muted leading-relaxed mb-4">
            Because college fees, hostel accommodation, and food are paid separately by parents, applying 50/30/20 blindly across total expenditure would misrepresent my real financial position.
            Inside the <strong>₹4,000 personal allowance</strong>, personal expenses take ~51.25% (₹2,050), target savings take 20% (₹800), and the remaining 28.75% (₹1,150) stays as an unallocated buffer that could lift savings toward ₹1,500/month (37.5%).
          </p>
          <div className="space-y-3 text-xs">
            {[
              { label: 'Essential Needs (50% ref.)', pct: summary.needsSharePct, color: 'bg-forest' },
              { label: 'Discretionary Wants (30% ref.)', pct: summary.wantsSharePct, color: 'bg-brass' },
              { label: 'Savings & Investments (20% ref.)', pct: summary.savingsSharePct, color: 'bg-gain' },
            ].map((row) => (
              <div key={row.label}>
                <div className="flex justify-between mb-1">
                  <span className="text-ink font-medium">{row.label}</span>
                  <span className="tabular-nums text-muted">
                    {row.pct === null ? '—' : formatPct(row.pct)}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-canvas border border-rule overflow-hidden">
                  <div
                    className={`h-full ${row.color}`}
                    style={{ width: `${row.pct === null ? 0 : Math.min(100, row.pct)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="editorial-card p-6">
          <h2 className="text-lg font-serif text-ink mb-2">Current Habits & Intended Discipline Measures</h2>
          <blockquote className="text-xs italic text-muted border-l-2 border-brass pl-3 mb-3 leading-relaxed">
            “{STUDENT_STATEMENTS.financialHabits}”
          </blockquote>
          <p className="text-[11px] text-muted mb-2">
            Note: aiming to save 20% is a target habit — not claimed as consistently achieved yet. Proposed discipline measures:
          </p>
          <ul className="space-y-1.5 text-xs text-ink/90 leading-relaxed list-disc pl-5">
            <li>Track personal expenses weekly and review spending at month-end</li>
            <li>Separate needs from wants and avoid unnecessary subscriptions / impulse buys</li>
            <li>Set aside target savings before discretionary spending</li>
            <li>Learn financial products before investing; maintain a dedicated emergency reserve</li>
          </ul>
          <div className="mt-4 pt-3 border-t border-rule text-xs text-muted">
            Accounting Check:{' '}
            <span className="tabular-nums font-medium text-ink">
              {formatINR(summary.totalActualExpenses)} + {formatINR(summary.monthlySavings)} +{' '}
              {formatINR(summary.monthlyInvestments)} + ({formatINR(summary.unallocatedSurplus)}) ={' '}
              {formatINR(summary.monthlyIncome)}
            </span>
          </div>
        </div>
      </section>
    </div>
  );
};
