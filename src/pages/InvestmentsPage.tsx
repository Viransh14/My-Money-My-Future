import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import {
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { PRODUCT_COMPARISONS, SAMPLE_ALLOCATION_CORPUS } from '../data/defaultData';
import { calculateSip, validateAllocation } from '../lib/calculations';
import { formatCompactINR, formatINR, formatPct } from '../lib/format';
import type { AllocationItem, SipState } from '../types/finance';
import { IllustrativeCallout, MetricCard, NumberField, PageHeader } from '../components/ui/SectionPrimitives';

interface InvestmentsPageProps {
  allocation: AllocationItem[];
  sip: SipState;
  isIllustrative: boolean;
  onChangeAllocation: (allocation: AllocationItem[]) => void;
  onChangeSip: (sip: SipState) => void;
}

const ALLOC_COLORS = ['#234D3C', '#5C8271', '#B58B48', '#8F9B94'];

export const InvestmentsPage: React.FC<InvestmentsPageProps> = ({
  allocation,
  sip,
  isIllustrative,
  onChangeAllocation,
  onChangeSip,
}) => {
  const [sampleCorpus, setSampleCorpus] = useState<number>(SAMPLE_ALLOCATION_CORPUS);
  const validation = useMemo(() => validateAllocation(allocation), [allocation]);
  const sipResult = useMemo(() => calculateSip(sip), [sip]);

  const conservative = useMemo(() => calculateSip({ ...sip, annualReturnPct: 6 }), [sip]);
  const moderate = useMemo(() => calculateSip({ ...sip, annualReturnPct: 10 }), [sip]);
  const optimistic = useMemo(() => calculateSip({ ...sip, annualReturnPct: 13 }), [sip]);

  const updatePct = (id: string, value: number) => {
    onChangeAllocation(
      allocation.map((item) => (item.id === id ? { ...item, percentage: value } : item))
    );
  };

  const pieData = allocation
    .filter((a) => Number.isFinite(a.percentage) && a.percentage > 0)
    .map((a) => ({ name: a.instrument, value: a.percentage }));

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Long-Term Growth"
        title="Savings & Investment Plan"
        description="No existing investments or holdings are disclosed or assumed. This page outlines a life-stage strategy — College (habit & emergency reserve first), Early Career (6-month reserve & diversified investing), and Long-Term Wealth (separate retirement & entrepreneurship funds). Every allocation and return below is an educational illustration, not a guarantee."
        isIllustrative={isIllustrative}
      />

      {/* Life-Stage Strategy */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="editorial-card p-5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-brass">Stage 1 · During College</span>
          <h2 className="mt-1 text-base font-serif text-ink">Habits & Liquidity First</h2>
          <p className="mt-1.5 text-xs text-muted leading-relaxed">
            Prioritize saving consistently toward the ₹25,000 student emergency buffer and learning risk, return, liquidity, inflation, and diversification. Consider small investing amounts only if affordable after essentials.
          </p>
        </div>
        <div className="editorial-card p-5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-brass">Stage 2 · Early Career</span>
          <h2 className="mt-1 text-base font-serif text-ink">Foundation & Regular SIPs</h2>
          <p className="mt-1.5 text-xs text-muted leading-relaxed">
            Complete the 6-month professional emergency reserve, review health insurance, and match each goal horizon to suitable instruments (deposits/debt for medium-term, diversified mutual funds for long-term).
          </p>
        </div>
        <div className="editorial-card p-5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-brass">Stage 3 · Long-Term Wealth</span>
          <h2 className="mt-1 text-base font-serif text-ink">Diversify & Separate Goals</h2>
          <p className="mt-1.5 text-xs text-muted leading-relaxed">
            Increase contributions as income grows, rebalance periodically, avoid assuming guaranteed high returns, and keep retirement compounding strictly separate from entrepreneurship capital.
          </p>
        </div>
      </section>

      {/* Saving vs Investing */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="editorial-card p-6">
          <h2 className="text-lg font-serif text-ink mb-2">Saving (Preservation & Liquidity)</h2>
          <p className="text-xs sm:text-sm text-muted leading-relaxed">
            Setting money aside in low-risk, easily accessible accounts for short-term goals (0–3 years) and emergencies.
            Priority is <strong>principal safety</strong> and predictable access—not beating inflation.
          </p>
        </div>
        <div className="editorial-card p-6">
          <h2 className="text-lg font-serif text-ink mb-2">Investing (Long-Term Growth)</h2>
          <p className="text-xs sm:text-sm text-muted leading-relaxed">
            Allocating capital into productive assets (bonds, equity index funds, diversified mutual funds, gold)
            over longer horizons (5–10+ years) to seek returns above inflation while accepting short-term volatility.
          </p>
        </div>
      </section>

      {/* Product Comparison Table */}
      <section className="editorial-card p-6">
        <h2 className="text-lg font-serif text-ink mb-1">Financial Products Comparison</h2>
        <p className="text-xs text-muted mb-4">
          No unverified current interest rates or statutory limits are hardcoded; verify prevailing terms directly from official banks, AMFI, or NSI portals.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse min-w-[820px]">
            <thead>
              <tr className="border-b border-rule text-left text-muted">
                <th className="py-2.5 pr-3 font-medium">Instrument</th>
                <th className="py-2.5 px-2 font-medium">Risk</th>
                <th className="py-2.5 px-2 font-medium">Liquidity</th>
                <th className="py-2.5 px-2 font-medium">Horizon</th>
                <th className="py-2.5 px-2 font-medium">Return Characteristics</th>
                <th className="py-2.5 px-2 font-medium">Advantages</th>
                <th className="py-2.5 pl-2 font-medium">Limitations</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule align-top">
              {PRODUCT_COMPARISONS.map((p) => (
                <tr key={p.name}>
                  <td className="py-3 pr-3">
                    <span className="font-medium text-ink block">{p.name}</span>
                    <span className="text-[11px] text-muted">{p.category}</span>
                  </td>
                  <td className="py-3 px-2 whitespace-nowrap text-ink">{p.risk}</td>
                  <td className="py-3 px-2 text-muted">{p.liquidity}</td>
                  <td className="py-3 px-2 whitespace-nowrap text-muted">{p.horizon}</td>
                  <td className="py-3 px-2 text-muted">{p.returnCharacteristics}</td>
                  <td className="py-3 px-2 text-ink/90">{p.advantages}</td>
                  <td className="py-3 pl-2 text-muted">{p.limitations}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Illustrative Allocation Editor */}
      <section className="editorial-card p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-serif text-ink">Illustrative Portfolio Allocation (Educational Only)</h2>
            <p className="text-xs text-muted mt-1">
              Percentages must total exactly 100%. Invalid allocations are flagged—never silently auto-normalized.
            </p>
          </div>
          <div className="w-44">
            <NumberField
              id="alloc-corpus"
              label="Illustrative Corpus (₹)"
              value={sampleCorpus}
              onChange={(v) => setSampleCorpus(Math.max(0, v))}
              min={0}
              step={10000}
              prefix="₹"
            />
          </div>
        </div>

        {/* Validation banner */}
        <div
          role={validation.isValid ? 'status' : 'alert'}
          className={`rounded-input border px-4 py-2.5 text-xs flex items-center gap-2 ${
            validation.isValid
              ? 'border-gain/35 bg-gain-tint text-gain'
              : 'border-loss/40 bg-loss-tint text-loss'
          }`}
        >
          {validation.isValid ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span>{validation.message}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-center">
          <div className="lg:col-span-3 overflow-x-auto">
            <table className="w-full text-xs border-collapse min-w-[460px]">
              <thead>
                <tr className="border-b border-rule text-left text-muted">
                  <th className="py-2 pr-2 font-medium">Instrument / Horizon</th>
                  <th className="py-2 px-2 font-medium text-right">Target (%)</th>
                  <th className="py-2 px-2 font-medium text-right">Amount (₹)</th>
                  <th className="py-2 pl-2 font-medium">Reasoning</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule align-top">
                {allocation.map((item) => {
                  const amount = validation.isValid
                    ? (sampleCorpus * Math.max(0, item.percentage)) / 100
                    : (sampleCorpus * Math.max(0, Number.isFinite(item.percentage) ? item.percentage : 0)) / 100;
                  return (
                    <tr key={item.id}>
                      <td className="py-3 pr-2">
                        <span className="font-medium text-ink block">{item.instrument}</span>
                        <span className="text-[11px] text-muted">{item.assetClass} · {item.timeHorizon}</span>
                      </td>
                      <td className="py-3 px-2 text-right">
                        <input
                          type="number"
                          min={0}
                          max={100}
                          step={5}
                          aria-label={`Allocation percentage for ${item.instrument}`}
                          value={item.percentage}
                          onChange={(e) => updatePct(item.id, Number(e.target.value))}
                          className="field-input w-20 ml-auto text-right py-1 px-2 text-xs tabular-nums"
                        />
                      </td>
                      <td className="py-3 px-2 text-right tabular-nums text-ink font-medium whitespace-nowrap">
                        {formatINR(amount)}
                      </td>
                      <td className="py-3 pl-2 text-muted">{item.reasoning}</td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-rule font-medium tabular-nums">
                  <td className="pt-2.5 pr-2 text-ink">Total Allocated</td>
                  <td className={`pt-2.5 px-2 text-right ${validation.isValid ? 'text-gain' : 'text-loss'}`}>
                    {formatPct(validation.totalPct)}
                  </td>
                  <td className="pt-2.5 px-2 text-right text-ink">
                    {formatINR((sampleCorpus * validation.totalPct) / 100)}
                  </td>
                  <td className="pt-2.5 pl-2 text-[11px] text-muted">Must equal 100%</td>
                </tr>
              </tfoot>
            </table>
          </div>

          <div className="lg:col-span-2 h-60 w-full" aria-label="Donut chart of illustrative investment allocation">
            {pieData.length === 0 ? (
              <p className="text-xs text-muted text-center py-20">Enter positive allocation percentages.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    isAnimationActive={false}
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={80}
                    paddingAngle={2}
                  >
                    {pieData.map((entry, idx) => (
                      <Cell key={entry.name} fill={ALLOC_COLORS[idx % ALLOC_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val: number) => `${val}%`} contentStyle={{ borderRadius: 6, borderColor: '#E1E5DE', fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <IllustrativeCallout title="Not Personal Investment Advice">
          This mix is an academic illustration of diversification across liquidity, stability, growth, and gold.
          Actual personal investing requires checking your own risk tolerance, tax position, and time horizon (or consulting a SEBI-registered advisor).
        </IllustrativeCallout>
      </section>

      {/* Compound Growth & SIP Calculator */}
      <section className="editorial-card p-6 space-y-6">
        <div>
          <h2 className="text-xl font-serif text-ink">Compound Growth & SIP Calculator</h2>
          <p className="text-xs sm:text-sm text-muted mt-1">
            Uses end-of-month contributions with nominal monthly rate convention:{' '}
            <code className="bg-canvas px-1 rounded text-ink">r = annual rate ÷ 12</code> and{' '}
            <code className="bg-canvas px-1 rounded text-ink">FV = P(1+r)^n + C[((1+r)^n − 1) / r]</code> (zero return handled separately as{' '}
            <code className="bg-canvas px-1 rounded text-ink">P + C×n</code>).
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <NumberField
            id="sip-p"
            label="Initial Investment (₹)"
            value={sip.initialInvestment}
            onChange={(v) => onChangeSip({ ...sip, initialInvestment: Math.max(0, v) })}
            min={0}
            step={5000}
            prefix="₹"
          />
          <NumberField
            id="sip-c"
            label="Monthly SIP (₹)"
            value={sip.monthlyContribution}
            onChange={(v) => onChangeSip({ ...sip, monthlyContribution: Math.max(0, v) })}
            min={0}
            step={500}
            prefix="₹"
          />
          <NumberField
            id="sip-r"
            label="Assumed Return (% p.a.)"
            value={sip.annualReturnPct}
            onChange={(v) => onChangeSip({ ...sip, annualReturnPct: v })}
            min={-50}
            max={50}
            step={0.5}
            suffix="%"
            helper={`Monthly r = ${sipResult.monthlyRatePct.toFixed(3)}%`}
          />
          <NumberField
            id="sip-y"
            label="Duration (Years)"
            value={sip.years}
            onChange={(v) => onChangeSip({ ...sip, years: Math.max(0, Math.min(60, v)) })}
            min={0}
            max={60}
            step={1}
            suffix="yrs"
          />
          <NumberField
            id="sip-inf"
            label="Inflation Assumption (%)"
            value={sip.inflationPct}
            onChange={(v) => onChangeSip({ ...sip, inflationPct: Math.max(0, Math.min(30, v)) })}
            min={0}
            max={30}
            step={0.5}
            suffix="%"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard label="Total Contributions" value={formatCompactINR(sipResult.totalContributions)} subtext={formatINR(sipResult.totalContributions)} />
          <MetricCard
            label="Estimated Future Value"
            value={formatCompactINR(sipResult.futureValue)}
            subtext={`Nominal (not guaranteed): ${formatINR(sipResult.futureValue)}`}
            tone={sipResult.isNegativeReturn ? 'negative' : 'accent'}
          />
          <MetricCard
            label="Estimated Growth / Gain"
            value={formatCompactINR(sipResult.estimatedGrowth)}
            subtext={formatINR(sipResult.estimatedGrowth)}
            tone={sipResult.estimatedGrowth < 0 ? 'negative' : 'positive'}
          />
          <MetricCard
            label="Inflation-Adjusted Value"
            value={formatCompactINR(sipResult.inflationAdjustedValue)}
            subtext={`In today's purchasing power (${sip.inflationPct}% inflation)`}
          />
        </div>

        {/* Line Chart */}
        <div className="h-72 w-full" aria-label="Line chart of SIP contributions versus estimated nominal and inflation-adjusted portfolio value">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={sipResult.series} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E1E5DE" />
              <XAxis dataKey="year" tickFormatter={(y: number) => `Yr ${y}`} tick={{ fill: '#626B64', fontSize: 11 }} />
              <YAxis tickFormatter={(v: number) => formatCompactINR(v)} tick={{ fill: '#626B64', fontSize: 11 }} />
              <Tooltip
                labelFormatter={(y: number) => `Year ${y}`}
                formatter={(val: number) => formatINR(val)}
                contentStyle={{ borderRadius: 6, borderColor: '#E1E5DE', fontSize: 12 }}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line isAnimationActive={false} type="monotone" dataKey="futureValue" name="Est. Future Value (Nominal)" stroke="#234D3C" strokeWidth={2.5} dot={false} />
              <Line isAnimationActive={false} type="monotone" dataKey="realValue" name="Inflation-Adjusted" stroke="#B58B48" strokeWidth={2} strokeDasharray="5 4" dot={false} />
              <Line isAnimationActive={false} type="monotone" dataKey="totalContributions" name="Total Contributed" stroke="#626B64" strokeWidth={1.75} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Scenario Table */}
        <div>
          <h3 className="text-base font-serif text-ink mb-2">Illustrative Scenario Comparison (Same Contributions & Duration)</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-rule text-left text-muted">
                  <th className="py-2 pr-3 font-medium">Scenario (Assumption Only)</th>
                  <th className="py-2 px-3 font-medium text-right">Assumed Return</th>
                  <th className="py-2 px-3 font-medium text-right">Total Contributed</th>
                  <th className="py-2 px-3 font-medium text-right">Est. Future Value</th>
                  <th className="py-2 pl-3 font-medium text-right">Real Value ({sip.inflationPct}% infl.)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule tabular-nums">
                {[
                  { label: 'Conservative (assumed)', rate: '6% p.a.', res: conservative },
                  { label: 'Moderate (assumed)', rate: '10% p.a.', res: moderate },
                  { label: 'Optimistic (assumed)', rate: '13% p.a.', res: optimistic },
                ].map((s) => (
                  <tr key={s.label}>
                    <td className="py-2.5 pr-3 text-ink font-medium">{s.label}</td>
                    <td className="py-2.5 px-3 text-right text-muted">{s.rate}</td>
                    <td className="py-2.5 px-3 text-right">{formatINR(s.res.totalContributions)}</td>
                    <td className="py-2.5 px-3 text-right text-forest font-medium">{formatINR(s.res.futureValue)}</td>
                    <td className="py-2.5 pl-3 text-right text-muted">{formatINR(s.res.inflationAdjustedValue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
};
