import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { STUDENT_STATEMENTS } from '../data/defaultData';
import type { InsuranceChecklistItem } from '../types/finance';
import { IllustrativeCallout, PageHeader } from '../components/ui/SectionPrimitives';

interface InsurancePageProps {
  checklist: InsuranceChecklistItem[];
  isIllustrative: boolean;
  onChange: (checklist: InsuranceChecklistItem[]) => void;
}

const KEY_CONCEPTS = [
  {
    title: 'Health Insurance',
    body: 'Transfers the risk of large hospitalization or medical treatment expenses to an insurer. Especially important as healthcare costs rise over time and employer group cover ends when changing jobs or starting a business.',
  },
  {
    title: 'Term Life Insurance',
    body: 'Pure financial protection that pays a lump sum to nominees if the insured dies during the policy term. Its purpose depends on whether dependents or unpaid liabilities rely on your income—not on investment returns.',
  },
  {
    title: 'Personal Accident & Disability Cover',
    body: 'Addresses the often-overlooked risk of accidental permanent or temporary disability interrupting a person’s ability to earn income during peak working years.',
  },
  {
    title: 'Existing Family & Employer Coverage',
    body: 'Always audit existing coverage documents (family floater sum insured, room-rent sub-limits, corporate group terms) before buying overlapping policies or assuming you are protected.',
  },
  {
    title: 'Nominees',
    body: 'A nominee is the person designated to receive policy proceeds in a claim. Keeping nominee details accurate and informing family where policy records live prevents claim delays.',
  },
  {
    title: 'Exclusions, Deductibles & Waiting Periods',
    body: 'Exclusions list conditions not covered; deductibles/co-pays specify amounts you pay first; waiting periods apply before pre-existing or specific conditions become eligible. Review the IRDAI Customer Information Sheet (CIS).',
  },
];

const STAGES: InsuranceChecklistItem['stage'][] = [
  'Current Student Life',
  'First Employment',
  'Independent Living',
  'Future Family Responsibilities',
];

export const InsurancePage: React.FC<InsurancePageProps> = ({ checklist, isIllustrative, onChange }) => {
  const checkedCount = checklist.filter((i) => i.checked).length;

  const toggleItem = (id: string) => {
    onChange(checklist.map((i) => (i.id === id ? { ...i, checked: !i.checked } : i)));
  };

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Risk Protection"
        title="Insurance Planning"
        description="Insurance is risk protection—not primarily an investment product. It protects your savings and future earning ability from low-frequency, high-impact financial shocks."
        isIllustrative={isIllustrative}
      />

      <IllustrativeCallout title="Existing Coverage Not Disclosed">
        <span className="italic">“{STUDENT_STATEMENTS.insurance}”</span>
        <span className="block mt-1">
          This plan does <strong>not</strong> assume you have or lack family, university, or individual coverage, and prescribes no arbitrary premiums or coverage amounts.
        </span>
      </IllustrativeCallout>

      {/* Core Concept Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {KEY_CONCEPTS.map((c) => (
          <article key={c.title} className="editorial-card p-5">
            <div className="flex items-center gap-2 mb-2">
              <ShieldCheck className="h-4 w-4 text-forest shrink-0" aria-hidden="true" />
              <h2 className="text-base font-serif text-ink">{c.title}</h2>
            </div>
            <p className="text-xs sm:text-sm text-muted leading-relaxed">{c.body}</p>
          </article>
        ))}
      </section>

      {/* Life-Stage Checklist */}
      <section className="editorial-card p-6 space-y-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-rule pb-4">
          <div>
            <h2 className="text-xl font-serif text-ink">Life-Stage Insurance Checklist</h2>
            <p className="text-xs text-muted mt-1">
              Track verification steps as you move from college life to employment and family responsibilities.
            </p>
          </div>
          <span className="text-xs font-medium text-forest bg-forest-tint px-3 py-1 rounded-full tabular-nums">
            {checkedCount} of {checklist.length} reviewed
          </span>
        </div>

        <div className="space-y-6">
          {STAGES.map((stage) => {
            const items = checklist.filter((i) => i.stage === stage);
            return (
              <div key={stage}>
                <h3 className="text-sm font-semibold uppercase tracking-wider text-brass mb-2.5">
                  {stage}
                </h3>
                <ul className="divide-y divide-rule border border-rule rounded-input bg-canvas/40">
                  {items.map((item) => (
                    <li key={item.id} className="p-3.5">
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={item.checked}
                          onChange={() => toggleItem(item.id)}
                          className="mt-1 h-4 w-4 rounded border-rule text-forest focus:ring-forest"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`text-sm ${item.checked ? 'line-through text-muted' : 'text-ink font-medium'}`}>
                              {item.item}
                            </span>
                            <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-surface border border-rule text-muted">
                              {item.category}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-muted leading-relaxed">{item.note}</p>
                        </div>
                      </label>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      <section className="editorial-card p-6 text-xs sm:text-sm text-muted leading-relaxed">
        <h2 className="text-lg font-serif text-ink mb-2">Terminology & Policyholder Rights Reference</h2>
        <p>
          Insurance terms such as Customer Information Sheet (CIS), free-look period, portability, waiting periods,
          and grievance redressal are regulated in India by the Insurance Regulatory and Development Authority of India (IRDAI).
          Verify current policyholder guidelines directly at{' '}
          <a href="https://irdai.gov.in" target="_blank" rel="noreferrer" className="text-forest underline underline-offset-2">
            irdai.gov.in
          </a>{' '}
          and{' '}
          <a href="https://www.policyholder.gov.in" target="_blank" rel="noreferrer" className="text-forest underline underline-offset-2">
            policyholder.gov.in
          </a>.
        </p>
      </section>
    </div>
  );
};
