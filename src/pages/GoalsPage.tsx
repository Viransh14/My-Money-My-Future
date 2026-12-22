import React, { useMemo, useState } from 'react';
import { Plus, Trash2, AlertCircle, CheckCircle2 } from 'lucide-react';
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
import { calculateGoalProgress } from '../lib/calculations';
import { formatCompactINR, formatINR, formatPct } from '../lib/format';
import type { FinancialGoal, GoalHorizon, GoalPriority } from '../types/finance';
import { MetricCard, PageHeader } from '../components/ui/SectionPrimitives';

interface GoalsPageProps {
  goals: FinancialGoal[];
  isIllustrative: boolean;
  onChange: (goals: FinancialGoal[]) => void;
}

const HORIZON_LABELS: Record<GoalHorizon, string> = {
  short: 'Short-Term (< 1 year)',
  medium: 'Medium-Term (1–5 years)',
  long: 'Long-Term (> 5 years)',
};

export const GoalsPage: React.FC<GoalsPageProps> = ({ goals, isIllustrative, onChange }) => {
  const [filterHorizon, setFilterHorizon] = useState<'all' | GoalHorizon>('all');
  const [showTableView, setShowTableView] = useState(false);

  const enriched = useMemo(
    () =>
      goals.map((goal) => ({
        goal,
        calc: calculateGoalProgress(goal),
      })),
    [goals]
  );

  const filtered = filterHorizon === 'all' ? enriched : enriched.filter((x) => x.goal.horizon === filterHorizon);

  const totalTarget = goals.reduce((s, g) => s + Math.max(0, g.targetAmount), 0);
  const totalSaved = goals.reduce((s, g) => s + Math.max(0, g.currentSaved), 0);
  const totalGap = Math.max(0, totalTarget - totalSaved);
  const totalMonthlyNoReturn = enriched.reduce(
    (s, x) => s + (x.calc.requiredMonthlySavingNoReturn ?? 0),
    0
  );

  const chartData = enriched.map(({ goal }) => ({
    name: goal.name.length > 22 ? `${goal.name.slice(0, 21)}…` : goal.name,
    fullName: goal.name,
    Saved: Math.max(0, goal.currentSaved),
    Remaining: Math.max(0, goal.targetAmount - goal.currentSaved),
  }));

  const updateGoal = (id: string, patch: Partial<FinancialGoal>) => {
    onChange(goals.map((g) => (g.id === id ? { ...g, ...patch } : g)));
  };

  const addGoal = () => {
    const newGoal: FinancialGoal = {
      id: `g-${Date.now()}`,
      name: 'New Financial Goal',
      horizon: 'medium',
      motivation: 'Describe why this goal matters to you personally.',
      targetAmount: 50000,
      currentSaved: 0,
      targetDate: '2029-12-31',
      priority: 'Medium',
      suggestedApproach: 'Select an instrument matching your time horizon.',
      expectedAnnualReturnPct: 0,
    };
    onChange([...goals, newGoal]);
  };

  const removeGoal = (id: string) => {
    onChange(goals.filter((g) => g.id !== id));
  };

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Goal Planning"
        title="My Financial Goals"
        description="Organize short-, medium-, and long-term priorities with clear timelines. Completing the ₹25,000 emergency reserve from ₹0 assumed start takes 32 months at ₹800/mo, 17 months at the proposed ₹1,500/mo (15 months faster), or 13 months at the ₹1,950/mo ceiling. Avoid double-counting savings across goals."
        isIllustrative={isIllustrative}
      />

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard label="Total Goal Targets" value={formatCompactINR(totalTarget)} subtext={`Exact: ${formatINR(totalTarget)}`} />
        <MetricCard label="Currently Saved" value={formatCompactINR(totalSaved)} subtext={`Exact: ${formatINR(totalSaved)} (incl. Emergency Buffer — not counted twice)`} tone="accent" />
        <MetricCard label="Remaining Funding Gap" value={formatCompactINR(totalGap)} subtext={`Exact: ${formatINR(totalGap)}`} />
        <MetricCard
          label="Monthly Need (0% Return)"
          value={formatINR(totalMonthlyNoReturn)}
          subtext="Sum of active goals excluding past-due items"
          tone="positive"
        />
      </div>

      {/* Progress Visualization */}
      <section className="editorial-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-lg font-serif text-ink">Goal Funding Progress</h2>
            <p className="text-xs text-muted">Amount currently saved versus remaining funding gap (in ₹)</p>
          </div>
          <button
            type="button"
            onClick={() => setShowTableView((v) => !v)}
            className="btn-secondary text-xs py-1.5 px-3"
          >
            {showTableView ? 'Show Chart View' : 'Show Data Table'}
          </button>
        </div>

        {showTableView ? (
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-rule text-left text-muted">
                  <th className="py-2 pr-3 font-medium">Goal</th>
                  <th className="py-2 px-3 font-medium">Horizon</th>
                  <th className="py-2 px-3 font-medium text-right">Target</th>
                  <th className="py-2 px-3 font-medium text-right">Saved</th>
                  <th className="py-2 px-3 font-medium text-right">Gap</th>
                  <th className="py-2 pl-3 font-medium text-right">Monthly (0% / Return)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule tabular-nums">
                {enriched.map(({ goal, calc }) => (
                  <tr key={goal.id}>
                    <td className="py-2.5 pr-3 font-medium text-ink">{goal.name}</td>
                    <td className="py-2.5 px-3 text-muted capitalize">{goal.horizon}</td>
                    <td className="py-2.5 px-3 text-right">{formatINR(goal.targetAmount)}</td>
                    <td className="py-2.5 px-3 text-right text-forest">{formatINR(goal.currentSaved)}</td>
                    <td className="py-2.5 px-3 text-right">{formatINR(calc.remainingGap)}</td>
                    <td className="py-2.5 pl-3 text-right">
                      {calc.requiredMonthlySavingNoReturn === null
                        ? 'Update date'
                        : `${formatINR(calc.requiredMonthlySavingNoReturn)} / ${formatINR(calc.requiredMonthlyWithReturn ?? 0)}`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : goals.length === 0 ? (
          <p className="text-sm text-muted py-8 text-center">No goals added yet. Click “Add Goal” below to begin.</p>
        ) : (
          <div className="h-72 w-full" aria-label="Bar chart showing saved amount and remaining funding gap for each goal">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E1E5DE" />
                <XAxis
                  type="number"
                  tickFormatter={(v: number) => formatCompactINR(v)}
                  tick={{ fill: '#626B64', fontSize: 11 }}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={158}
                  tick={{ fill: '#18251E', fontSize: 11 }}
                />
                <Tooltip
                  formatter={(value: number) => formatINR(value)}
                  contentStyle={{ borderRadius: 6, borderColor: '#E1E5DE', fontSize: 12 }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar isAnimationActive={false} dataKey="Saved" stackId="a" fill="#234D3C" radius={[0, 0, 0, 0]} />
                <Bar isAnimationActive={false} dataKey="Remaining" stackId="a" fill="#D9C59E" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* Filter & Add Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter goals by horizon">
          {(['all', 'short', 'medium', 'long'] as const).map((h) => (
            <button
              key={h}
              type="button"
              onClick={() => setFilterHorizon(h)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors ${
                filterHorizon === h
                  ? 'bg-forest text-white border-forest'
                  : 'bg-surface text-ink border-rule hover:border-forest/40'
              }`}
            >
              {h === 'all' ? `All (${goals.length})` : HORIZON_LABELS[h]}
            </button>
          ))}
        </div>
        <button type="button" onClick={addGoal} className="btn-primary text-xs">
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Add Goal
        </button>
      </div>

      {/* Editable SMART Goal Cards */}
      <div className="space-y-5">
        {filtered.map(({ goal, calc }) => (
          <article key={goal.id} className="editorial-card p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-rule">
              <div className="flex-1 min-w-[220px]">
                <label htmlFor={`goal-name-${goal.id}`} className="sr-only">Goal name</label>
                <input
                  id={`goal-name-${goal.id}`}
                  type="text"
                  value={goal.name}
                  onChange={(e) => updateGoal(goal.id, { name: e.target.value })}
                  className="w-full font-serif text-xl text-ink bg-transparent border-b border-transparent hover:border-rule focus:border-forest focus:outline-none pb-0.5"
                />
                <div className="mt-2 flex flex-wrap gap-2 items-center">
                  <select
                    aria-label={`Horizon for ${goal.name}`}
                    value={goal.horizon}
                    onChange={(e) => updateGoal(goal.id, { horizon: e.target.value as GoalHorizon })}
                    className="rounded-input border border-rule bg-canvas px-2 py-1 text-xs text-ink"
                  >
                    <option value="short">Short-term (&lt; 1 yr)</option>
                    <option value="medium">Medium-term (1–5 yrs)</option>
                    <option value="long">Long-term (&gt; 5 yrs)</option>
                  </select>
                  <select
                    aria-label={`Priority for ${goal.name}`}
                    value={goal.priority}
                    onChange={(e) => updateGoal(goal.id, { priority: e.target.value as GoalPriority })}
                    className="rounded-input border border-rule bg-canvas px-2 py-1 text-xs text-ink"
                  >
                    <option value="High">Priority: High</option>
                    <option value="Medium">Priority: Medium</option>
                    <option value="Low">Priority: Low</option>
                  </select>
                  {calc.isFullyFunded && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-gain-tint px-2.5 py-0.5 text-[11px] font-medium text-gain">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> Fully funded
                    </span>
                  )}
                  {calc.isPastDue && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-loss-tint px-2.5 py-0.5 text-[11px] font-medium text-loss">
                      <AlertCircle className="h-3 w-3" aria-hidden="true" /> Past due date
                    </span>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => removeGoal(goal.id)}
                className="text-muted hover:text-loss p-1.5 rounded-input transition-colors"
                aria-label={`Delete goal ${goal.name}`}
                title="Remove goal"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label htmlFor={`target-${goal.id}`} className="field-label">Target Amount (₹)</label>
                <input
                  id={`target-${goal.id}`}
                  type="number"
                  min={0}
                  step={1000}
                  value={goal.targetAmount}
                  onChange={(e) => updateGoal(goal.id, { targetAmount: Math.max(0, Number(e.target.value) || 0) })}
                  className="field-input tabular-nums"
                />
              </div>
              <div>
                <label htmlFor={`saved-${goal.id}`} className="field-label">Current Saved (₹)</label>
                <input
                  id={`saved-${goal.id}`}
                  type="number"
                  min={0}
                  step={500}
                  value={goal.currentSaved}
                  onChange={(e) => updateGoal(goal.id, { currentSaved: Math.max(0, Number(e.target.value) || 0) })}
                  className="field-input tabular-nums"
                />
              </div>
              <div>
                <label htmlFor={`date-${goal.id}`} className="field-label">Target Date</label>
                <input
                  id={`date-${goal.id}`}
                  type="date"
                  value={goal.targetDate}
                  onChange={(e) => updateGoal(goal.id, { targetDate: e.target.value })}
                  className="field-input tabular-nums"
                />
              </div>
              <div>
                <label htmlFor={`ret-${goal.id}`} className="field-label">Assumed Return (% p.a.)</label>
                <input
                  id={`ret-${goal.id}`}
                  type="number"
                  min={-20}
                  max={30}
                  step={0.5}
                  value={goal.expectedAnnualReturnPct}
                  onChange={(e) =>
                    updateGoal(goal.id, { expectedAnnualReturnPct: Number(e.target.value) || 0 })
                  }
                  className="field-input tabular-nums"
                />
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor={`mot-${goal.id}`} className="field-label">Personal Motivation</label>
                <textarea
                  id={`mot-${goal.id}`}
                  rows={2}
                  value={goal.motivation}
                  onChange={(e) => updateGoal(goal.id, { motivation: e.target.value })}
                  className="field-input text-xs"
                />
              </div>
              <div>
                <label htmlFor={`app-${goal.id}`} className="field-label">Suggested Saving / Investing Approach</label>
                <textarea
                  id={`app-${goal.id}`}
                  rows={2}
                  value={goal.suggestedApproach}
                  onChange={(e) => updateGoal(goal.id, { suggestedApproach: e.target.value })}
                  className="field-input text-xs"
                />
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mt-5">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-muted">Progress: {formatPct(calc.progressPct)} funded</span>
                <span className="text-ink font-medium tabular-nums">
                  Gap: {formatINR(calc.remainingGap)}
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-canvas border border-rule overflow-hidden">
                <div
                  className="h-full bg-forest transition-all duration-300"
                  style={{ width: `${calc.progressPct}%` }}
                />
              </div>
            </div>

            {/* Derived Monthly Comparison */}
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-input bg-canvas border border-rule p-3.5 text-xs">
              <div>
                <span className="text-muted block">Timeline Status</span>
                <span className="font-medium text-ink mt-0.5 block">{calc.statusMessage}</span>
              </div>
              <div>
                <span className="text-muted block">Pure Saving (0% return)</span>
                <span className="font-serif text-base text-ink tabular-nums mt-0.5 block">
                  {calc.requiredMonthlySavingNoReturn === null
                    ? '—'
                    : `${formatINR(calc.requiredMonthlySavingNoReturn)} / mo`}
                </span>
              </div>
              <div>
                <span className="text-muted block">
                  With {calc.usedReturnPct}% p.a. assumption (not guaranteed)
                </span>
                <span className="font-serif text-base text-forest tabular-nums mt-0.5 block">
                  {calc.requiredMonthlyWithReturn === null
                    ? '—'
                    : `${formatINR(calc.requiredMonthlyWithReturn)} / mo`}
                </span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
