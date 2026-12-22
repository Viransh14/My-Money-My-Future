import React, { useMemo } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ACADEMIC_META, SALARY_SCENARIOS, STUDENT_STATEMENTS } from '../data/defaultData';
import { calculateFutureRoadmap, calculateInflation } from '../lib/calculations';
import { formatCompactINR, formatINR, formatPct } from '../lib/format';
import type { FuturePlanState, InflationState } from '../types/finance';
import { IllustrativeCallout, MetricCard, NumberField, PageHeader } from '../components/ui/SectionPrimitives';

interface FuturePageProps {
  future: FuturePlanState;
  inflation: InflationState;
  isIllustrative: boolean;
  onChangeFuture: (future: FuturePlanState) => void;
  onChangeInflation: (inflation: InflationState) => void;
}

const MILESTONES = [
  { age: 'Age 19 (Now)', title: 'Financial Awareness & Saving Habit', detail: 'Manage ₹4,000 personal allowance, aim for 20% saving (₹800/mo), and build core budgeting discipline.' },
  { age: 'College Years', title: 'Technical Skills & Reserve Progress', detail: 'Deepen AI, data science, and software skills; steadily build toward the ₹25,000 student reserve (~32 mos @ ₹800/mo).' },
  { age: 'Graduation (est. 22)', title: 'First Role & Independent Costs', detail: 'Target tech employment in Bangalore, Delhi, or Hyderabad (₹10L–₹18L expected range); clarify CTC vs gross vs take-home.' },
  { age: 'Early Career', title: '6-Month Reserve & Diversified SIPs', detail: 'Carry Stage 1 reserve forward to 6× essentials, review health insurance, and automate long-term investing.' },
  { age: 'Growth & Age 35', title: 'Lean Venture & Independence Review', detail: 'Build an AI/software venture with minimal upfront cost and review progress — no long-term goal assumed guaranteed by 35.' },
];

export const FuturePage: React.FC<FuturePageProps> = ({
  future,
  inflation,
  isIllustrative,
  onChangeFuture,
  onChangeInflation,
}) => {
  const roadmap = useMemo(() => calculateFutureRoadmap(future), [future]);
  const infResult = useMemo(() => calculateInflation(inflation), [inflation]);

  // Scenario comparisons
  const baseCase = roadmap;
  const higherSavings = useMemo(
    () =>
      calculateFutureRoadmap({
        ...future,
        savingsAndInvestmentRatePct: Math.min(80, future.savingsAndInvestmentRatePct + 10),
        monthlyLifestyleExpenses: Math.max(0, future.monthlyLifestyleExpenses * 0.9),
      }),
    [future]
  );
  const conservativeReturn = useMemo(
    () =>
      calculateFutureRoadmap({
        ...future,
        expectedPortfolioReturnPct: Math.max(0, future.expectedPortfolioReturnPct - 3),
      }),
    [future]
  );

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Long-Term Planning"
        title="My Financial Future"
        description="Starting from current age 19 with an editable graduation age assumption (default 22). Models your ₹10L–₹18L expected annual compensation range (CTC vs. gross unspecified) across Bangalore, Delhi, or Hyderabad. All future earnings and net-worth outcomes are illustrative assumptions — not guarantees."
        isIllustrative={isIllustrative}
      />

      <IllustrativeCallout title="Compensation & Tax Clarification">
        Your stated <strong>₹10,00,000–₹18,00,000</strong> expectation has not been specified as CTC or gross salary.
        Use the editable <strong>Estimated Take-Home Ratio (%)</strong> rather than assuming fabricated future tax laws.
      </IllustrativeCallout>

      {/* Salary Scenarios + Entrepreneurship + City Discussion */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="editorial-card p-6">
          <h2 className="text-lg font-serif text-ink mb-2">Expected Starting Salary Scenarios</h2>
          <p className="text-xs text-muted mb-3">Unspecified annual compensation expectation (click to apply as Base projection input).</p>
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="border-b border-rule text-left text-muted">
                <th className="py-2 pr-2 font-medium">Scenario</th>
                <th className="py-2 px-2 font-medium text-right">Annual</th>
                <th className="py-2 px-2 font-medium text-right">Monthly Gross Equiv.</th>
                <th className="py-2 pl-2 font-medium text-right">Est. Net ({future.estimatedTakeHomeRatioPct}%)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule tabular-nums">
              {SALARY_SCENARIOS.map((s) => (
                <tr key={s.id}>
                  <td className="py-2 pr-2">
                    <button
                      type="button"
                      onClick={() => onChangeFuture({ ...future, grossAnnualSalary: s.annualCompensation })}
                      className="font-medium text-forest underline underline-offset-2 text-left"
                    >
                      {s.label}
                    </button>
                  </td>
                  <td className="py-2 px-2 text-right">{formatINR(s.annualCompensation)}</td>
                  <td className="py-2 px-2 text-right text-muted">{formatINR(s.annualCompensation / 12)}</td>
                  <td className="py-2 pl-2 text-right font-medium text-ink">
                    {formatINR((s.annualCompensation * future.estimatedTakeHomeRatioPct) / 100 / 12)}/mo
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-[11px] text-muted">
            Preferred locations: <strong>{ACADEMIC_META.preferredCities.join(', ')}</strong>. Housing, rent, and commuting differ across metro areas, directly shifting your real savings rate — verify actual living costs locally before accepting an offer.
          </p>
        </div>

        <div className="editorial-card p-6">
          <h2 className="text-lg font-serif text-ink mb-2">Entrepreneurship Milestone (AI &amp; Software)</h2>
          <blockquote className="text-xs italic text-muted border-l-2 border-brass pl-3 mb-3 leading-relaxed">
            “{STUDENT_STATEMENTS.entrepreneurship}”
          </blockquote>
          <p className="text-[11px] text-muted mb-2">Financial principles guiding this goal (no current business or revenue assumed):</p>
          <ul className="space-y-1.5 text-xs text-ink/90 list-disc pl-5 leading-relaxed">
            <li>Start with minimal fixed costs and validate with low-cost prototypes</li>
            <li>Keep personal emergency reserves strictly separate from business capital</li>
            <li>Build a dedicated venture opportunity fund and reinvest earned revenue</li>
            <li>Avoid excessive borrowing during early experimentation</li>
          </ul>
        </div>
      </section>

      {/* Compact Milestone Timeline */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {MILESTONES.map((m) => (
          <div key={m.age} className="editorial-card p-4">
            <span className="text-[11px] font-semibold text-brass uppercase tracking-wider">Age {m.age}</span>
            <h2 className="mt-1 text-sm font-serif text-ink leading-snug">{m.title}</h2>
            <p className="mt-1.5 text-[11px] text-muted leading-relaxed">{m.detail}</p>
          </div>
        ))}
      </section>

      {/* Editable Projection Inputs */}
      <section className="editorial-card p-6 space-y-5">
        <h2 className="text-lg font-serif text-ink">Editable Projection Assumptions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <NumberField id="fp-age" label="Current Age" value={future.currentAge} onChange={(v) => onChangeFuture({ ...future, currentAge: Math.max(16, Math.min(70, v)) })} min={16} max={70} />
          <NumberField id="fp-grad-age" label="Graduation Age (Assumption)" value={future.graduationAge ?? 22} onChange={(v) => onChangeFuture({ ...future, graduationAge: Math.max(future.currentAge, Math.min(future.targetAge, v)) })} min={future.currentAge} max={future.targetAge} />
          <NumberField id="fp-target-age" label="Target Age" value={future.targetAge} onChange={(v) => onChangeFuture({ ...future, targetAge: Math.max(future.currentAge, Math.min(80, v)) })} min={18} max={80} />
          <NumberField id="fp-salary" label="Starting Annual Comp. (₹)" value={future.grossAnnualSalary} onChange={(v) => onChangeFuture({ ...future, grossAnnualSalary: Math.max(0, v) })} min={0} step={50000} prefix="₹" helper="CTC vs gross unspecified" />
          <NumberField id="fp-takehome" label="Est. Take-Home Ratio (%)" value={future.estimatedTakeHomeRatioPct} onChange={(v) => onChangeFuture({ ...future, estimatedTakeHomeRatioPct: Math.max(0, Math.min(100, v)) })} min={0} max={100} suffix="%" helper="Net income estimate after deductions" />
          <NumberField id="fp-growth" label="Annual Salary Growth (%)" value={future.salaryGrowthPct} onChange={(v) => onChangeFuture({ ...future, salaryGrowthPct: v })} min={-10} max={30} step={0.5} suffix="%" />
          <NumberField id="fp-ess" label="Monthly Essential Expenses (₹)" value={future.monthlyEssentialExpenses} onChange={(v) => onChangeFuture({ ...future, monthlyEssentialExpenses: Math.max(0, v) })} min={0} step={1000} prefix="₹" />
          <NumberField id="fp-life" label="Monthly Lifestyle Expenses (₹)" value={future.monthlyLifestyleExpenses} onChange={(v) => onChangeFuture({ ...future, monthlyLifestyleExpenses: Math.max(0, v) })} min={0} step={1000} prefix="₹" />
          <NumberField id="fp-infl" label="Annual Expense Inflation (%)" value={future.expenseInflationPct} onChange={(v) => onChangeFuture({ ...future, expenseInflationPct: Math.max(0, Math.min(20, v)) })} min={0} max={20} step={0.5} suffix="%" />
          <NumberField id="fp-save" label="Target Savings Rate (% of take-home)" value={future.savingsAndInvestmentRatePct} onChange={(v) => onChangeFuture({ ...future, savingsAndInvestmentRatePct: Math.max(0, Math.min(90, v)) })} min={0} max={90} suffix="%" />
          <NumberField id="fp-ret" label="Assumed Portfolio Return (%)" value={future.expectedPortfolioReturnPct} onChange={(v) => onChangeFuture({ ...future, expectedPortfolioReturnPct: v })} min={-20} max={30} step={0.5} suffix="%" />
          <NumberField id="fp-assets" label="Existing Assets (₹)" value={future.existingAssets} onChange={(v) => onChangeFuture({ ...future, existingAssets: Math.max(0, v) })} min={0} step={10000} prefix="₹" />
          <NumberField id="fp-liab" label="Existing Liabilities (₹)" value={future.existingLiabilities} onChange={(v) => onChangeFuture({ ...future, existingLiabilities: Math.max(0, v) })} min={0} step={10000} prefix="₹" />
        </div>
      </section>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <MetricCard
          label={`Projected Net Worth at Age ${roadmap.finalAge}`}
          value={formatCompactINR(roadmap.finalNetWorth)}
          subtext={`Assets − Liabilities (${formatINR(roadmap.finalNetWorth)})`}
          tone="accent"
        />
        <MetricCard
          label="Cumulative Contributions Added"
          value={formatCompactINR(roadmap.totalContributions)}
          subtext="Capped at available cash flow after expenses"
        />
        <MetricCard
          label={`Est. Annual Expenses at Age ${roadmap.finalAge}`}
          value={formatCompactINR(roadmap.finalAnnualExpenses)}
          subtext={`Reflects ${future.expenseInflationPct}% annual inflation`}
        />
      </div>

      {/* Chart */}
      <section className="editorial-card p-6">
        <h2 className="text-lg font-serif text-ink mb-1">Projected Net Worth & Income Path</h2>
        <p className="text-xs text-muted mb-4">Illustrative nominal values in ₹ (not inflation-adjusted in chart)</p>
        <div className="h-72 w-full" aria-label="Area chart of projected net worth and estimated annual take-home income">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={roadmap.rows} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E1E5DE" />
              <XAxis dataKey="age" tickFormatter={(a: number) => `Age ${a}`} tick={{ fill: '#626B64', fontSize: 11 }} />
              <YAxis tickFormatter={(v: number) => formatCompactINR(v)} tick={{ fill: '#626B64', fontSize: 11 }} />
              <Tooltip
                labelFormatter={(a: number) => `Age ${a}`}
                formatter={(val: number) => formatINR(val)}
                contentStyle={{ borderRadius: 6, borderColor: '#E1E5DE', fontSize: 12 }}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Area isAnimationActive={false} type="monotone" dataKey="projectedNetWorth" name="Projected Net Worth" stroke="#234D3C" fill="#234D3C" fillOpacity={0.18} strokeWidth={2} />
              <Area isAnimationActive={false} type="monotone" dataKey="estimatedTakeHomeAnnual" name="Est. Take-Home Income / yr" stroke="#B58B48" fill="#B58B48" fillOpacity={0.08} strokeWidth={1.75} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Scenario Comparison */}
      <section className="editorial-card p-6">
        <h2 className="text-lg font-serif text-ink mb-3">Scenario Comparison at Age {roadmap.finalAge}</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-rule text-left text-muted">
                <th className="py-2 pr-3 font-medium">Scenario</th>
                <th className="py-2 px-3 font-medium text-right">Savings / Return Assumption</th>
                <th className="py-2 px-3 font-medium text-right">Total Added</th>
                <th className="py-2 pl-3 font-medium text-right">Est. Net Worth</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule tabular-nums">
              <tr>
                <td className="py-2.5 pr-3 font-medium text-ink">Base Assumptions</td>
                <td className="py-2.5 px-3 text-right text-muted">{future.savingsAndInvestmentRatePct}% / {future.expectedPortfolioReturnPct}%</td>
                <td className="py-2.5 px-3 text-right">{formatCompactINR(baseCase.totalContributions)}</td>
                <td className="py-2.5 pl-3 text-right text-forest font-medium">{formatCompactINR(baseCase.finalNetWorth)}</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-medium text-ink">Higher Savings & −10% Lifestyle</td>
                <td className="py-2.5 px-3 text-right text-muted">{Math.min(80, future.savingsAndInvestmentRatePct + 10)}% / {future.expectedPortfolioReturnPct}%</td>
                <td className="py-2.5 px-3 text-right">{formatCompactINR(higherSavings.totalContributions)}</td>
                <td className="py-2.5 pl-3 text-right text-gain font-medium">{formatCompactINR(higherSavings.finalNetWorth)}</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-medium text-ink">Lower Return (−3% p.a.)</td>
                <td className="py-2.5 px-3 text-right text-muted">{future.savingsAndInvestmentRatePct}% / {Math.max(0, future.expectedPortfolioReturnPct - 3)}%</td>
                <td className="py-2.5 px-3 text-right">{formatCompactINR(conservativeReturn.totalContributions)}</td>
                <td className="py-2.5 pl-3 text-right text-muted font-medium">{formatCompactINR(conservativeReturn.finalNetWorth)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Year-by-year table */}
      <section className="editorial-card p-6">
        <h2 className="text-lg font-serif text-ink mb-3">Year-by-Year Projection Schedule</h2>
        <div className="overflow-x-auto max-h-80 overflow-y-auto">
          <table className="w-full text-xs border-collapse min-w-[680px]">
            <thead className="sticky top-0 bg-surface border-b border-rule text-left text-muted">
              <tr>
                <th className="py-2 pr-2 font-medium">Age</th>
                <th className="py-2 px-2 font-medium text-right">Gross Salary</th>
                <th className="py-2 px-2 font-medium text-right">Est. Take-Home</th>
                <th className="py-2 px-2 font-medium text-right">Total Expenses</th>
                <th className="py-2 px-2 font-medium text-right">Contribution</th>
                <th className="py-2 pl-2 font-medium text-right">Proj. Net Worth</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule tabular-nums">
              {roadmap.rows.map((row) => (
                <tr key={row.age}>
                  <td className="py-2 pr-2 font-medium text-ink">{row.age}</td>
                  <td className="py-2 px-2 text-right text-muted">{formatINR(row.grossAnnualSalary)}</td>
                  <td className="py-2 px-2 text-right">{formatINR(row.estimatedTakeHomeAnnual)}</td>
                  <td className="py-2 px-2 text-right text-muted">{formatINR(row.totalAnnualExpenses)}</td>
                  <td className="py-2 px-2 text-right text-forest">{formatINR(row.annualSavingsContribution)}</td>
                  <td className="py-2 pl-2 text-right font-medium text-ink">{formatINR(row.projectedNetWorth)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Inflation Calculator */}
      <section className="editorial-card p-6 space-y-4">
        <div>
          <h2 className="text-lg font-serif text-ink">Inflation Impact Calculator</h2>
          <p className="text-xs text-muted mt-1">
            Formula: <code className="bg-canvas px-1 rounded text-ink">Future Cost = Current Cost × (1 + Inflation Rate)^Years</code>
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <NumberField id="inf-cost" label="Current Cost (₹)" value={inflation.currentCost} onChange={(v) => onChangeInflation({ ...inflation, currentCost: Math.max(0, v) })} min={0} step={5000} prefix="₹" />
          <NumberField id="inf-rate" label="Annual Inflation Rate (%)" value={inflation.inflationRatePct} onChange={(v) => onChangeInflation({ ...inflation, inflationRatePct: v })} min={-10} max={30} step={0.5} suffix="%" />
          <NumberField id="inf-yrs" label="Years" value={inflation.years} onChange={(v) => onChangeInflation({ ...inflation, years: Math.max(0, Math.min(80, v)) })} min={0} max={80} suffix="yrs" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="rounded-input border border-rule bg-canvas p-3.5">
            <span className="text-muted block">Future Equivalent Cost</span>
            <span className="font-serif text-xl text-forest tabular-nums mt-0.5 block">{formatINR(infResult.futureCost)}</span>
          </div>
          <div className="rounded-input border border-rule bg-canvas p-3.5">
            <span className="text-muted block">Cumulative Price Increase</span>
            <span className="font-serif text-xl text-ink tabular-nums mt-0.5 block">
              {formatINR(infResult.cumulativeIncrease)} ({formatPct(infResult.increasePct)})
            </span>
          </div>
          <div className="rounded-input border border-rule bg-canvas p-3.5">
            <span className="text-muted block">Today’s {formatINR(inflation.currentCost)} Worth Later</span>
            <span className="font-serif text-xl text-loss tabular-nums mt-0.5 block">{formatINR(infResult.purchasingPowerOfTodayRupee)}</span>
          </div>
        </div>
      </section>
    </div>
  );
};
