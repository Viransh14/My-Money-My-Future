import React, { useMemo } from 'react';
import { CheckCircle2, ShieldAlert } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { calculateBudgetSummary, calculateEmergencyFund } from '../lib/calculations';
import { formatINR, formatMonthsAsDuration, formatPct } from '../lib/format';
import type { BudgetState, EmergencyFundState } from '../types/finance';
import { IllustrativeCallout, MetricCard, NumberField, PageHeader } from '../components/ui/SectionPrimitives';

interface EmergencyFundPageProps {
  emergency: EmergencyFundState;
  budget: BudgetState;
  isIllustrative: boolean;
  onChange: (emergency: EmergencyFundState) => void;
}

export const EmergencyFundPage: React.FC<EmergencyFundPageProps> = ({
  emergency,
  budget,
  isIllustrative,
  onChange,
}) => {
  const budgetSummary = useMemo(() => calculateBudgetSummary(budget), [budget]);
  const effectiveState: EmergencyFundState = emergency.useBudgetEssentials
    ? { ...emergency, essentialMonthlyExpenses: budgetSummary.essentialActual }
    : emergency;

  const result = useMemo(() => calculateEmergencyFund(effectiveState), [effectiveState]);

  const compareData = [
    {
      name: '3-Month Reserve',
      Target: result.threeMonthTarget,
      Funded: Math.min(result.existingSavings, result.threeMonthTarget),
      Gap: result.threeMonthGap,
    },
    {
      name: '6-Month Reserve',
      Target: result.sixMonthTarget,
      Funded: Math.min(result.existingSavings, result.sixMonthTarget),
      Gap: result.sixMonthGap,
    },
    {
      name: `Your Target (${result.targetMonths} mo)`,
      Target: result.targetAmount,
      Funded: Math.min(result.existingSavings, result.targetAmount),
      Gap: result.remainingGap,
    },
  ];

  const stage1Target = 25000;
  const stage1Gap = Math.max(0, stage1Target - emergency.existingSavings);
  const stage1Sensitivity = [
    { monthly: 800, label: ' (20% stated target)' },
    { monthly: 1500, label: ' (proposed improved — 15 mo faster)' },
    { monthly: 1950, label: ' (theoretical max, ₹0 buffer)' },
  ].map((item) => ({
    monthly: item.monthly,
    label: item.label,
    months: stage1Gap === 0 ? 0 : Math.ceil(stage1Gap / item.monthly),
    pctOfAllowance: (item.monthly / 4000) * 100,
  }));
  const stage2Scenarios = [20000, 25000, 30000, 40000].map((ess) => ({
    essential: ess,
    target: ess * 6,
  }));

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Liquidity & Safety Net"
        title="Emergency Fund"
        description="Stage 1 builds a ₹25,000 student emergency reserve (assuming ₹0 starting balance since existing savings are not disclosed). Stage 2 carries that balance forward and scales to 6 months of essential living expenses after graduation — never double-counted."
        isIllustrative={isIllustrative}
      />

      <IllustrativeCallout title="Existing Savings Not Disclosed">
        Calculations assume a <strong>₹0 starting balance</strong> solely for illustration. At the stated <strong>₹800/month</strong> target (20%),
        reaching ₹25,000 takes <strong>32 months</strong>. Switching to the proposed improved strategy (<strong>₹1,500/month</strong>, 37.5%, leaving a ₹450 buffer)
        reaches ₹25,000 in <strong>17 months</strong> — <strong>15 months faster</strong>. Theoretical max (<strong>₹1,950/month</strong>, ₹0 buffer) takes <strong>13 months</strong>.
      </IllustrativeCallout>

      {/* Stage 1 Sensitivity + Stage 2 Scenarios */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="editorial-card p-6">
          <h2 className="text-lg font-serif text-ink mb-1">Stage 1: Student Reserve Sensitivity (Target ₹25,000)</h2>
          <p className="text-xs text-muted mb-3">Excludes interest earned; assumes ₹0 start unless edited below.</p>
          <table className="w-full text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-rule text-left text-muted">
                <th className="py-2 pr-2 font-medium">Monthly Saving</th>
                <th className="py-2 px-2 font-medium text-right">% of ₹4k Allowance</th>
                <th className="py-2 pl-2 font-medium text-right">Months to ₹25,000</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule tabular-nums">
              {stage1Sensitivity.map((row) => (
                <tr key={row.monthly} className={row.monthly === 800 ? 'bg-forest-tint/60 font-medium' : ''}>
                  <td className="py-2 pr-2 text-ink">{formatINR(row.monthly)}/mo{row.label}</td>
                  <td className="py-2 px-2 text-right text-muted">{row.pctOfAllowance.toFixed(1)}%</td>
                  <td className="py-2 pl-2 text-right text-forest">{row.months} months</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-[11px] text-muted">Proposed ₹1,500/mo preserves a ₹450 monthly buffer; ₹1,950/mo leaves ₹0 buffer for unexpected small costs.</p>
        </div>

        <div className="editorial-card p-6">
          <h2 className="text-lg font-serif text-ink mb-1">Stage 2: Post-Graduation Reserve (6 × Essentials)</h2>
          <p className="text-xs text-muted mb-3">Illustrative future monthly living expense scenarios (not actual future costs).</p>
          <table className="w-full text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-rule text-left text-muted">
                <th className="py-2 pr-2 font-medium">Essential Monthly Scenario</th>
                <th className="py-2 px-2 font-medium text-right">Formula</th>
                <th className="py-2 pl-2 font-medium text-right">6-Month Target</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule tabular-nums">
              {stage2Scenarios.map((s) => (
                <tr key={s.essential}>
                  <td className="py-2 pr-2 text-ink">{formatINR(s.essential)}/mo</td>
                  <td className="py-2 px-2 text-right text-muted">× 6 months</td>
                  <td className="py-2 pl-2 text-right font-medium text-forest">{formatINR(s.target)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-[11px] text-muted">Carry the Stage 1 student reserve forward into Stage 2 — never count both as separate assets.</p>
        </div>
      </section>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label={`Target Reserve (${result.targetMonths} months)`}
          value={formatINR(result.targetAmount)}
          subtext={`Formula: ${formatINR(result.essentialMonthlyExpenses)} × ${result.targetMonths}`}
        />
        <MetricCard
          label="Remaining Funding Gap"
          value={formatINR(result.remainingGap)}
          subtext={`Existing: ${formatINR(result.existingSavings)}`}
          tone={result.isAchieved ? 'positive' : 'default'}
        />
        <MetricCard
          label="Percentage Funded"
          value={formatPct(result.fundedPct)}
          subtext={result.isAchieved ? 'Fully funded target' : 'Excluding any interest earned'}
          tone={result.isAchieved ? 'positive' : 'accent'}
        />
        <MetricCard
          label="Estimated Time Required"
          value={formatMonthsAsDuration(result.monthsToTarget)}
          subtext={`At ${formatINR(effectiveState.monthlyContribution)}/month contribution`}
        />
      </div>

      {/* Calculator */}
      <section className="editorial-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-lg font-serif text-ink">Interactive Emergency Fund Calculator</h2>
          <label className="inline-flex items-center gap-2 text-xs text-ink cursor-pointer">
            <input
              type="checkbox"
              checked={emergency.useBudgetEssentials}
              onChange={(e) => onChange({ ...emergency, useBudgetEssentials: e.target.checked })}
              className="rounded border-rule text-forest focus:ring-forest"
            />
            Sync essential expenses from Monthly Budget ({formatINR(budgetSummary.essentialActual)})
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <NumberField
            id="ef-essential"
            label="Essential Monthly Expenses (₹)"
            value={effectiveState.essentialMonthlyExpenses}
            onChange={(v) =>
              onChange({ ...emergency, useBudgetEssentials: false, essentialMonthlyExpenses: Math.max(0, v) })
            }
            min={0}
            step={500}
            prefix="₹"
            helper="Food, housing, transit, utilities, core academic costs"
          />
          <NumberField
            id="ef-months"
            label="Target Number of Months"
            value={emergency.targetMonths}
            onChange={(v) => onChange({ ...emergency, targetMonths: Math.max(0, Math.min(36, v)) })}
            min={0}
            max={36}
            step={1}
            suffix="mos"
            helper="Students: often 3 mo; salaried: 6+ mo"
          />
          <NumberField
            id="ef-existing"
            label="Existing Emergency Savings (₹)"
            value={emergency.existingSavings}
            onChange={(v) => onChange({ ...emergency, existingSavings: Math.max(0, v) })}
            min={0}
            step={500}
            prefix="₹"
          />
          <NumberField
            id="ef-contribution"
            label="Monthly Contribution (₹)"
            value={emergency.monthlyContribution}
            onChange={(v) => onChange({ ...emergency, monthlyContribution: Math.max(0, v) })}
            min={0}
            step={250}
            prefix="₹"
          />
        </div>

        <div className="mt-5 rounded-input border border-rule bg-canvas px-4 py-3 text-xs sm:text-sm flex items-start gap-2.5">
          {result.isAchieved ? (
            <CheckCircle2 className="h-4 w-4 text-gain shrink-0 mt-0.5" aria-hidden="true" />
          ) : (
            <ShieldAlert className="h-4 w-4 text-brass shrink-0 mt-0.5" aria-hidden="true" />
          )}
          <span className="text-ink/90">{result.statusMessage}</span>
        </div>

        {/* Visual Progress */}
        <div className="mt-5">
          <div className="flex justify-between text-xs mb-1.5">
            <span className="text-muted">Funding progress</span>
            <span className="font-medium tabular-nums text-ink">{formatPct(result.fundedPct)}</span>
          </div>
          <div className="h-3 rounded-full bg-canvas border border-rule overflow-hidden">
            <div className="h-full bg-forest transition-all duration-300" style={{ width: `${result.fundedPct}%` }} />
          </div>
        </div>
      </section>

      {/* 3-month vs 6-month Comparison */}
      <section className="editorial-card p-6">
        <h2 className="text-lg font-serif text-ink mb-1">3-Month vs. 6-Month Reserve Comparison</h2>
        <p className="text-xs text-muted mb-4">
          How your current liquid reserve compares across common safety milestones (in ₹)
        </p>
        <div className="h-64 w-full" aria-label="Bar chart comparing 3-month, 6-month, and custom emergency fund targets">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={compareData} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E1E5DE" />
              <XAxis dataKey="name" tick={{ fill: '#18251E', fontSize: 12 }} />
              <YAxis tickFormatter={(v: number) => `₹${(v / 1000).toFixed(0)}k`} tick={{ fill: '#626B64', fontSize: 11 }} />
              <Tooltip formatter={(val: number) => formatINR(val)} contentStyle={{ borderRadius: 6, borderColor: '#E1E5DE', fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar isAnimationActive={false} dataKey="Funded" stackId="a" fill="#234D3C" />
              <Bar isAnimationActive={false} dataKey="Gap" stackId="a" fill="#D9C59E" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="rounded-input border border-rule bg-canvas p-3.5">
            <span className="font-semibold text-ink block">3-Month Student Benchmark</span>
            <span className="tabular-nums text-forest text-base font-serif mt-0.5 block">
              {formatINR(result.threeMonthTarget)}
            </span>
            <span className="text-muted">Gap remaining: {formatINR(result.threeMonthGap)}</span>
          </div>
          <div className="rounded-input border border-rule bg-canvas p-3.5">
            <span className="font-semibold text-ink block">6-Month Early-Career Benchmark</span>
            <span className="tabular-nums text-forest text-base font-serif mt-0.5 block">
              {formatINR(result.sixMonthTarget)}
            </span>
            <span className="text-muted">Gap remaining: {formatINR(result.sixMonthGap)}</span>
          </div>
        </div>
      </section>

      {/* Conceptual Guide */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="editorial-card p-6 space-y-3 text-xs sm:text-sm text-ink/90 leading-relaxed">
          <h2 className="text-lg font-serif text-ink">Emergency vs. Planned Purchase</h2>
          <p>
            <strong>Genuine emergency:</strong> unpredictable, urgent, and necessary—for example, sudden medical costs,
            urgent laptop repair during exams, or an unexpected gap between jobs.
          </p>
          <p>
            <strong>Planned purchase:</strong> foreseeable expenses such as festival travel, a new phone, or semester fees.
            These belong in a short-term sinking fund or goal bucket, not inside your emergency reserve.
          </p>
        </div>

        <div className="editorial-card p-6 space-y-3 text-xs sm:text-sm text-ink/90 leading-relaxed">
          <h2 className="text-lg font-serif text-ink">Why Liquidity Beats High Returns Here</h2>
          <p>
            Volatile investments like equities can drop sharply precisely when economic stress creates a personal emergency.
            Forced selling locks in losses.
          </p>
          <p>
            Emergency money belongs in liquid, capital-preserving accounts (such as a separate savings account or
            instant-redemption / sweep-in deposit) even if interest trails inflation. Growth belongs in long-term investments.
          </p>
        </div>
      </section>

      {/* Editable Action Plan */}
      <section className="editorial-card p-6">
        <h2 className="text-lg font-serif text-ink mb-2">Editable Emergency Fund Action Plan</h2>
        <p className="text-xs text-muted mb-3">
          Note how your reserve requirements will expand after graduation once rent, commuting, and independent bills begin.
        </p>
        <label htmlFor="ef-action-plan" className="sr-only">Emergency fund action plan</label>
        <textarea
          id="ef-action-plan"
          rows={3}
          value={emergency.actionPlanNote}
          onChange={(e) => onChange({ ...emergency, actionPlanNote: e.target.value })}
          className="field-input text-sm leading-relaxed"
        />
      </section>
    </div>
  );
};
