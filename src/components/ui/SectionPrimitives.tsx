import React from 'react';
import { Info } from 'lucide-react';

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description: string;
  showIllustrativeBadge?: boolean;
  isIllustrative?: boolean;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  eyebrow,
  title,
  description,
  showIllustrativeBadge = true,
  isIllustrative = true,
}) => (
  <header className="mb-8 border-b border-rule pb-6">
    <div className="flex flex-wrap items-center gap-3 mb-2">
      <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-forest">
        {eyebrow}
      </span>
      {showIllustrativeBadge && isIllustrative && (
        <span className="illustrative-badge">
          <Info className="h-3 w-3" aria-hidden="true" />
          Explore Scenarios — hypothetical assumptions
        </span>
      )}
    </div>
    <h1 className="text-3xl sm:text-4xl font-serif font-normal text-ink leading-tight">
      {title}
    </h1>
    <p className="mt-3 max-w-3xl text-sm sm:text-base text-muted leading-relaxed">
      {description}
    </p>
  </header>
);

interface MetricCardProps {
  label: string;
  value: string;
  subtext?: string;
  tone?: 'default' | 'positive' | 'negative' | 'accent';
}

export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  subtext,
  tone = 'default',
}) => {
  const valueClass =
    tone === 'positive'
      ? 'text-gain'
      : tone === 'negative'
      ? 'text-loss'
      : tone === 'accent'
      ? 'text-forest'
      : 'text-ink';

  return (
    <div className="editorial-card p-5">
      <p className="text-xs font-medium text-muted tracking-wide">{label}</p>
      <p className={`mt-2 text-2xl font-serif tabular-nums ${valueClass}`}>{value}</p>
      {subtext && <p className="mt-1.5 text-xs text-muted leading-relaxed">{subtext}</p>}
    </div>
  );
};

interface IllustrativeCalloutProps {
  children: React.ReactNode;
  title?: string;
}

export const IllustrativeCallout: React.FC<IllustrativeCalloutProps> = ({
  title = 'Illustrative Data Notice',
  children,
}) => (
  <div className="rounded-card border border-brass/35 bg-brass-tint/70 px-4 py-3 text-xs sm:text-sm text-[#5B431B] leading-relaxed flex gap-3 items-start">
    <Info className="h-4 w-4 shrink-0 mt-0.5 text-brass" aria-hidden="true" />
    <div>
      <strong className="font-semibold text-[#473312]">{title}: </strong>
      {children}
    </div>
  </div>
);

interface NumberFieldProps {
  id: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  prefix?: string;
  suffix?: string;
  helper?: string;
}

export const NumberField: React.FC<NumberFieldProps> = ({
  id,
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  prefix,
  suffix,
  helper,
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    if (raw === '') {
      onChange(0);
      return;
    }
    const parsed = Number(raw);
    if (Number.isFinite(parsed)) {
      onChange(parsed);
    }
  };

  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      <div className="relative flex items-center">
        {prefix && (
          <span className="pointer-events-none absolute left-3 text-xs font-medium text-muted">
            {prefix}
          </span>
        )}
        <input
          id={id}
          type="number"
          className={`field-input tabular-nums ${prefix ? 'pl-7' : ''} ${suffix ? 'pr-10' : ''}`}
          value={Number.isFinite(value) ? value : 0}
          onChange={handleChange}
          min={min}
          max={max}
          step={step}
        />
        {suffix && (
          <span className="pointer-events-none absolute right-3 text-xs font-medium text-muted">
            {suffix}
          </span>
        )}
      </div>
      {helper && <p className="mt-1 text-[11px] text-muted">{helper}</p>}
    </div>
  );
};
