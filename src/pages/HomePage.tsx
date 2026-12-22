import React from 'react';
import {
  ArrowRight,
  Clock,
  Compass,
  Layers,
  Scale,
  Shield,
  Target,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { ACADEMIC_META, SAVINGS_STRATEGIES, TOTAL_STUDENT_COSTS } from '../data/defaultData';
import { calculateBudgetSummary, calculateEmergencyFund } from '../lib/calculations';
import { formatCompactINR, formatINR, formatPct } from '../lib/format';
import type { AppState, PageId } from '../types/finance';
import { IllustrativeCallout, MetricCard } from '../components/ui/SectionPrimitives';

interface HomePageProps {
  state: AppState;
  onUpdateVision: (vision: string) => void;
  onNavigate: (page: PageId) => void;
}

const JOURNEY_PHASES = [
  {
    phase: 'Stage 1 · Current Profile (Age 19)',
    title: 'Foundation & Habit Building',
    detail: 'Manage the ₹4,000 monthly allowance, aim for a 20% saving rate (₹800/mo), separate personal spending from family-supported costs, and build AI/software skills.',
  },
  {
    phase: 'Stage 2 · Early Career',
    title: 'Stability & Protection',
    detail: 'Transition into roles across Bangalore, Delhi, or Hyderabad (₹10L–₹18L expected range), scale emergency reserves to 6 months, and evaluate independent health insurance.',
  },
  {
    phase: 'Stage 3 · Growth Phase',
    title: 'Lean Entrepreneurship',
    detail: 'Build an AI, software, and digital services venture starting with minimal fixed costs and reinvesting revenue—keeping business capital separate from personal reserves.',
  },
  {
    phase: 'Stage 4 · Long-Term',
    title: 'Financial Independence',
    detail: 'Compound diversified investments and multiple income streams toward lasting independence, home ownership, mobility, and a comfortable retirement.',
  },
];

const FINANCIAL_PRINCIPLES = [
  { icon: Wallet, title: 'Spend intentionally', desc: 'Direct money toward genuine needs and priorities before discretionary purchases.' },
  { icon: Target, title: 'Save consistently', desc: 'Set savings aside first and treat regularity as more important than size.' },
  { icon: Shield, title: 'Build security before risk', desc: 'Establish an emergency buffer and understand risk protection before taking large bets.' },
  { icon: Clock, title: 'Invest with patience', desc: 'Match time horizons to suitable instruments and let compounding work over years.' },
  { icon: Scale, title: 'Avoid unnecessary debt', desc: 'Keep fixed commitments lean during college and early entrepreneurial experimentation.' },
  { icon: Layers, title: 'Build multiple income streams', desc: 'Pair strong career skills with scalable technology and business opportunities.' },
];

export const HomePage: React.FC<HomePageProps> = ({ state, onUpdateVision, onNavigate }) => {
  const budget = calculateBudgetSummary(state.budget);
  const emergency = calculateEmergencyFund(state.emergency);
  const totalStudentMonthly = TOTAL_STUDENT_COSTS.items.reduce((s, it) => s + it.midpointMonthly, 0);
  const studentTarget = 25000;
  const emergencyStudentPct = Math.min(100, (emergency.existingSavings / studentTarget) * 100);
  const improvedStrategy = SAVINGS_STRATEGIES.find((s) => s.id === 'improved');
  const currentSavingsRate = budget.savingsRatePct ?? 0;

  const nextMilestones = [
    {
      label: 'Maintain a minimum 20% savings target',
      status: `${formatPct(currentSavingsRate)} target (${formatINR(budget.monthlySavings)}/mo)`,
      met: currentSavingsRate >= 20,
    },
    {
      label: `Build a ${formatINR(studentTarget)} student emergency reserve`,
      status: `${formatINR(emergency.existingSavings)} of ${formatINR(studentTarget)} (assumed ₹0 start · not disclosed)`,
      met: emergency.existingSavings >= studentTarget,
    },
    {
      label: 'Improve monthly expense tracking',
      status: `${state.budget.expenses.length} categories monitored (${formatINR(budget.totalActualExpenses)}/mo est.)`,
      met: false,
    },
    {
      label: `Explore the proposed ${formatINR(improvedStrategy?.savings ?? 1500)} monthly savings strategy`,
      status: `${improvedStrategy?.savingsRatePct ?? 37.5}% rate · ${improvedStrategy?.monthsTo25k ?? 17} mo to ${formatINR(studentTarget)}`,
      met: budget.monthlySavings >= (improvedStrategy?.savings ?? 1500),
    },
    {
      label: 'Prepare for financial independence after graduation',
      status: `Scale to ${state.emergency.targetMonths}× essential expenses (${formatINR(emergency.targetAmount)}) once earning`,
      met: false,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Editorial Hero */}
      <section className="border-b border-rule pb-8">
        <div className="flex flex-wrap items-center gap-3 mb-3">
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-forest">
            Personal Financial Roadmap
          </span>
          {state.dataModeLabel === 'illustrative' && (
            <span className="illustrative-badge">Explore Scenarios — hypothetical assumptions</span>
          )}
        </div>
        <h1 className="text-4xl sm:text-5xl font-serif font-normal text-ink leading-[1.12]">
          {ACADEMIC_META.projectTitle}
        </h1>
        <p className="mt-2 text-lg sm:text-xl font-serif text-brass">
          {ACADEMIC_META.subtitle}
        </p>
        <p className="mt-4 max-w-3xl text-sm sm:text-base text-muted leading-relaxed">
          A private, locally calculated personal wealth planner designed to grow across every stage of life —
          from managing a student allowance toward career stability, lean entrepreneurship, and long-term financial independence.
        </p>

        {/* Editable Profile Snapshot */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="rounded-input border border-rule bg-surface px-3.5 py-2.5">
            <span className="block text-muted">Profile</span>
            <span className="mt-0.5 block font-medium text-ink">{ACADEMIC_META.studentName}, Age {ACADEMIC_META.age}</span>
          </div>
          <div className="rounded-input border border-rule bg-surface px-3.5 py-2.5">
            <span className="block text-muted">Current Stage</span>
            <span className="mt-0.5 block font-medium text-ink">{ACADEMIC_META.livingArrangement} · {ACADEMIC_META.institution}</span>
          </div>
          <div className="rounded-input border border-rule bg-surface px-3.5 py-2.5">
            <span className="block text-muted">Focus Areas</span>
            <span className="mt-0.5 block font-medium text-ink">AI, Software &amp; Entrepreneurship</span>
          </div>
          <div className="rounded-input border border-rule bg-surface px-3.5 py-2.5">
            <span className="block text-muted">Target Career Cities</span>
            <span className="mt-0.5 block font-medium text-ink">{ACADEMIC_META.preferredCities.join(', ')}</span>
          </div>
        </div>
      </section>

      <IllustrativeCallout title="Funding Structure &amp; Assumptions">
        <strong>Personal allowance (₹4,000/month)</strong> covers personal spending (est. midpoint <strong>₹2,050</strong>, range ₹1,750–₹2,350),
        target savings (<strong>₹800</strong>, 20%), and unallocated surplus (<strong>₹1,150</strong>, 28.75%).{' '}
        <strong>Parents separately pay</strong> college fees (₹25,000/mo equiv., ₹3,00,000/yr), food (~₹5,500/mo), and hostel accommodation (exact amount not disclosed).
        Existing savings are not disclosed (₹0 assumed for emergency projections). Expected starting compensation (₹10L–₹18L) leaves CTC vs. gross unspecified as an editable assumption.
      </IllustrativeCallout>

      {/* Live Derived Summary Metrics */}
      <section aria-labelledby="live-metrics-heading">
        <div className="flex items-baseline justify-between mb-4">
          <h2 id="live-metrics-heading" className="text-xl font-serif text-ink">
            Plan Snapshot
          </h2>
          <span className="text-xs text-muted">Derived live from your editable figures</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            label="Target Allowance Savings Rate"
            value={budget.savingsRatePct === null ? '—' : formatPct(budget.savingsRatePct)}
            subtext={`Target ${formatINR(budget.monthlySavings)}/mo (₹9,600/yr) of ${formatINR(budget.monthlyIncome)}`}
            tone={budget.savingsRatePct !== null && budget.savingsRatePct >= 20 ? 'positive' : 'default'}
          />
          <MetricCard
            label="Unallocated Surplus"
            value={formatINR(budget.unallocatedSurplus)}
            subtext={`Expenses ${formatINR(budget.totalActualExpenses)} (51.25%) · Surplus ${formatPct(budget.monthlyIncome > 0 ? (budget.unallocatedSurplus / budget.monthlyIncome) * 100 : 0, 2)}`}
            tone={budget.isDeficit ? 'negative' : 'positive'}
          />
          <MetricCard
            label="Student Reserve (₹25,000 Target)"
            value={formatPct(emergencyStudentPct)}
            subtext="Assumed ₹0 start · 32 mo @ ₹800 · 17 mo @ ₹1,500"
            tone="accent"
          />
          <MetricCard
            label="Known Family-Supported / mo"
            value={formatCompactINR(30500)}
            subtext={`Fees ₹25k + Food ₹5.5k (excl. hostel) · Total known ${formatCompactINR(totalStudentMonthly)}`}
          />
        </div>
      </section>

      {/* Editable Personal Financial Vision */}
      <section className="editorial-card p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
          <h2 className="text-xl font-serif text-ink">Personal Financial Vision</h2>
          <span className="text-xs text-muted">Editable — update as your priorities evolve</span>
        </div>
        <label htmlFor="vision-statement" className="sr-only">
          Editable personal financial vision statement
        </label>
        <textarea
          id="vision-statement"
          rows={3}
          value={state.reflections.visionStatement}
          onChange={(e) => onUpdateVision(e.target.value)}
          className="field-input text-sm sm:text-base font-serif leading-relaxed text-ink"
        />
      </section>

      {/* Financial Journey Timeline */}
      <section aria-labelledby="journey-heading">
        <h2 id="journey-heading" className="text-xl font-serif text-ink mb-4">
          Financial Journey Roadmap
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {JOURNEY_PHASES.map((step, index) => (
            <div key={step.phase} className="editorial-card p-5 flex flex-col">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-brass">
                {step.phase}
              </span>
              <h3 className="mt-1.5 text-lg font-serif text-ink">{step.title}</h3>
              <p className="mt-2 text-xs text-muted leading-relaxed flex-1">{step.detail}</p>
              <span className="mt-4 pt-3 border-t border-rule text-[11px] text-forest font-medium">
                Stage 0{index + 1}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Quick Navigation */}
      <section aria-labelledby="sections-heading">
        <h2 id="sections-heading" className="text-xl font-serif text-ink mb-4">
          Explore the Platform
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[
            { id: 'goals' as PageId, title: 'Financial Goals', desc: 'Short-, medium-, and long-term SMART goal planning calculator.' },
            { id: 'budget' as PageId, title: 'Monthly Budget', desc: 'Personal allowance allocation, savings strategies, and expense tracking.' },
            { id: 'emergency' as PageId, title: 'Emergency Fund', desc: 'Two-stage liquidity buffer from student reserve to 6 months of essentials.' },
            { id: 'investments' as PageId, title: 'Savings & Investing', desc: 'Instrument comparison, portfolio allocation editor, and SIP projections.' },
            { id: 'insurance' as PageId, title: 'Insurance Planning', desc: 'Health, life, and disability risk-protection checklist across life stages.' },
            { id: 'future' as PageId, title: 'Financial Future', desc: 'Long-term income scenarios, entrepreneurship, and inflation calculator.' },
          ].map((card) => (
            <button
              key={card.id}
              type="button"
              onClick={() => onNavigate(card.id)}
              className="editorial-card p-4 text-left transition-colors hover:border-forest/50 hover:bg-forest-tint/30 group"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-serif text-ink group-hover:text-forest">
                  {card.title}
                </h3>
                <ArrowRight className="h-4 w-4 text-muted group-hover:text-forest shrink-0" aria-hidden="true" />
              </div>
              <p className="mt-1.5 text-xs text-muted leading-relaxed">{card.desc}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Financial Principles & Next Milestones */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="editorial-card p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="text-lg font-serif text-ink">My Financial Principles</h2>
            <Compass className="h-4 w-4 text-brass shrink-0" aria-hidden="true" />
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-4">
            {FINANCIAL_PRINCIPLES.map(({ icon: Icon, title, desc }) => (
              <li key={title} className="flex items-start gap-2.5">
                <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-input bg-forest-tint text-forest">
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-ink">{title}</p>
                  <p className="mt-0.5 text-[11px] text-muted leading-relaxed">{desc}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="editorial-card p-6 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="text-lg font-serif text-ink">My Next Financial Milestones</h2>
            <TrendingUp className="h-4 w-4 text-forest shrink-0" aria-hidden="true" />
          </div>
          <ul className="divide-y divide-rule text-xs sm:text-sm flex-1">
            {nextMilestones.map((m) => (
              <li key={m.label} className="py-2.5 flex items-start gap-3">
                <span
                  className={`mt-1.5 h-2 w-2 rounded-full shrink-0 ${
                    m.met ? 'bg-gain' : 'bg-brass'
                  }`}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="font-medium text-ink text-xs sm:text-[13px] leading-snug">{m.label}</p>
                  <p className="text-[11px] text-muted mt-0.5">{m.status}</p>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-3 pt-3 border-t border-rule text-[11px] text-muted">
            Indicators reflect current targets and assumptions — actual balances remain undisclosed until entered.
          </p>
        </div>
      </section>
    </div>
  );
};
