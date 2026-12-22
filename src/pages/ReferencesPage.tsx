import React from 'react';
import { ExternalLink, CheckCircle2 } from 'lucide-react';
import { VERIFIED_REFERENCES } from '../data/defaultData';
import { PageHeader } from '../components/ui/SectionPrimitives';

export const ReferencesPage: React.FC = () => (
  <div className="space-y-8">
    <PageHeader
      eyebrow="Knowledge & Transparency"
      title="Resources and Methodology"
      description="Official financial education sources, exact formulas behind every calculator, projection assumptions, risk disclosures, and how your data stays strictly private on your device."
      showIllustrativeBadge={false}
    />

    {/* Verified Sources */}
    <section className="editorial-card p-6">
      <h2 className="text-xl font-serif text-ink mb-4">Official Financial Education Resources</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-xs sm:text-sm border-collapse min-w-[680px]">
          <thead>
            <tr className="border-b border-rule text-left text-muted">
              <th className="py-2.5 pr-3 font-medium">Organization</th>
              <th className="py-2.5 px-3 font-medium">Resource &amp; Link</th>
              <th className="py-2.5 px-3 font-medium">Topics Covered</th>
              <th className="py-2.5 pl-3 font-medium whitespace-nowrap">Accessed</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-rule align-top">
            {VERIFIED_REFERENCES.filter((r) => r.id !== 'ref-gsites').map((ref) => (
              <tr key={ref.id}>
                <td className="py-3 pr-3 font-medium text-ink">{ref.organization}</td>
                <td className="py-3 px-3">
                  <a
                    href={ref.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-forest underline underline-offset-2 hover:text-forest-light"
                  >
                    {ref.title}
                    <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                  </a>
                  <span className="flex items-center gap-1 mt-1 text-[11px] text-gain">
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                    Verified {ref.accessDate}
                  </span>
                </td>
                <td className="py-3 px-3 text-muted">{ref.supports}</td>
                <td className="py-3 pl-3 text-muted whitespace-nowrap">{ref.accessDate}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>

    {/* Calculation Methodology */}
    <section className="editorial-card p-6 space-y-4">
      <h2 className="text-xl font-serif text-ink">Calculation Methodology &amp; Assumptions</h2>
      <ul className="space-y-3 text-xs sm:text-sm text-ink/90 leading-relaxed list-disc pl-5">
        <li>
          <strong>Monthly Budget Identity:</strong>{' '}
          <code className="bg-canvas px-1 rounded">Income = Expenses + Savings + Investments + Unallocated Surplus</code>.
          Savings and investments sit outside expenses to avoid double-counting. Deficits remain negative rather than clamped.
        </li>
        <li>
          <strong>Savings Rate:</strong>{' '}
          <code className="bg-canvas px-1 rounded">(Monthly Savings + Monthly Investments) ÷ Monthly Income × 100</code>.
          Displays “—” when income is zero.
        </li>
        <li>
          <strong>Goal Contributions:</strong> Pure saving divides the remaining gap by months left.
          Return-adjusted estimates solve the end-of-month future-value annuity formula using nominal monthly rate{' '}
          <code className="bg-canvas px-1 rounded">r = Annual Rate ÷ 12</code>.
        </li>
        <li>
          <strong>Emergency Fund Target:</strong>{' '}
          <code className="bg-canvas px-1 rounded">Target = Essential Monthly Expenses × Target Months</code>.
          Funding time excludes interest earned and handles zero contributions cleanly.
        </li>
        <li>
          <strong>SIP &amp; Compound Growth (End-of-Month):</strong>{' '}
          <code className="bg-canvas px-1 rounded">FV = P(1+r)^n + C[((1+r)^n − 1) / r]</code> for{' '}
          <code className="bg-canvas px-1 rounded">r ≠ 0</code>, and{' '}
          <code className="bg-canvas px-1 rounded">FV = P + C×n</code> when <code className="bg-canvas px-1 rounded">r = 0</code>.
          Inflation-adjusted value discounts nominal FV by <code className="bg-canvas px-1 rounded">(1 + Inflation)^(n/12)</code>.
        </li>
        <li>
          <strong>Inflation Cost Escalation:</strong>{' '}
          <code className="bg-canvas px-1 rounded">Future Cost = Current Cost × (1 + Inflation Rate)^Years</code>.
        </li>
      </ul>
      <p className="text-xs text-muted">
        All intermediate calculations retain full floating-point precision; rounding occurs only when displaying values in Indian Rupees (en-IN locale).
      </p>
    </section>

    {/* Privacy + Risk Disclosure */}
    <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="editorial-card p-6 space-y-2.5 text-xs sm:text-sm text-ink/90 leading-relaxed">
        <h2 className="text-lg font-serif text-ink">Data Privacy</h2>
        <p>
          Every calculation executes strictly locally inside your browser. No backend server, analytics script,
          advertising tracker, or third-party endpoint receives your financial inputs.
        </p>
        <p>
          Clicking <strong>Save</strong> stores preferences solely in this browser’s{' '}
          <code className="bg-canvas px-1 rounded">localStorage</code>; clicking <strong>Reset</strong> clears them immediately.
        </p>
      </div>

      <div className="editorial-card p-6 space-y-2.5 text-xs sm:text-sm text-ink/90 leading-relaxed">
        <h2 className="text-lg font-serif text-ink">Risk &amp; Projection Disclosures</h2>
        <p>
          Constant-rate calculators smooth out market volatility, sequence-of-returns risk, career interruptions,
          variable inflation, and evolving tax rules.
        </p>
        <p>
          Projected future values, return assumptions, and compensation scenarios are planning tools — never guarantees
          or formal financial advice. Verify current scheme terms and policy documents before making decisions.
        </p>
      </div>
    </section>

    {/* Acknowledgement */}
    <section className="editorial-card p-6 space-y-2.5 text-xs sm:text-sm text-ink/90 leading-relaxed">
      <h2 className="text-lg font-serif text-ink">Tools &amp; Transparency Acknowledgement</h2>
      <p>
        Built with Vite, React, TypeScript, Tailwind CSS, Recharts, and Lucide Icons.
        AI assistance (Google Antigravity / Gemini) was used transparently for frontend engineering, formula verification,
        and design refinement.
      </p>
    </section>
  </div>
);
