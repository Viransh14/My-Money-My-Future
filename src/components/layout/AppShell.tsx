import React, { useState } from 'react';
import {
  BookOpen,
  Compass,
  Menu,
  PiggyBank,
  Printer,
  RotateCcw,
  Save,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Wallet,
  X,
  Home,
} from 'lucide-react';
import { ACADEMIC_META } from '../../data/defaultData';
import type { PageId } from '../../types/finance';

export const NAV_ITEMS: { id: PageId; label: string; shortLabel: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'home', label: 'Overview', shortLabel: 'Overview', icon: Home },
  { id: 'goals', label: 'Financial Goals', shortLabel: 'Goals', icon: Target },
  { id: 'budget', label: 'Monthly Budget', shortLabel: 'Budget', icon: Wallet },
  { id: 'emergency', label: 'Emergency Fund', shortLabel: 'Emergency', icon: PiggyBank },
  { id: 'investments', label: 'Savings & Investing', shortLabel: 'Investing', icon: TrendingUp },
  { id: 'insurance', label: 'Insurance Planning', shortLabel: 'Insurance', icon: ShieldCheck },
  { id: 'future', label: 'Financial Future', shortLabel: 'Future', icon: Compass },
  { id: 'reflections', label: 'Reflections & Learnings', shortLabel: 'Reflections', icon: Sparkles },
  { id: 'references', label: 'Resources & Methodology', shortLabel: 'Resources', icon: BookOpen },
];

interface AppShellProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  dataModeLabel: 'illustrative' | 'personal';
  onToggleDataMode: () => void;
  onSave: () => void;
  onReset: () => void;
  saveStatus: string | null;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  activePage,
  onNavigate,
  dataModeLabel,
  onToggleDataMode,
  onSave,
  onReset,
  saveStatus,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSelectPage = (page: PageId) => {
    onNavigate(page);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between border-b border-rule bg-surface/95 backdrop-blur-sm px-4 py-3 no-print">
        <button
          type="button"
          onClick={() => handleSelectPage('home')}
          className="text-left focus-visible:outline-forest"
        >
          <span className="block font-serif text-base text-ink leading-tight">
            {ACADEMIC_META.projectTitle}
          </span>
          <span className="block text-[11px] text-muted">
            Personal Finance · {ACADEMIC_META.studentName}
          </span>
        </button>
        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-input border border-rule text-ink hover:bg-forest-tint"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex no-print" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div
            className="fixed inset-0 bg-ink/30"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <nav className="relative z-50 w-72 max-w-[85vw] bg-surface h-full border-r border-rule flex flex-col overflow-y-auto p-5">
            <div className="flex items-start justify-between pb-4 border-b border-rule">
              <div>
                <p className="font-serif text-lg text-ink">{ACADEMIC_META.projectTitle}</p>
                <p className="text-xs text-muted mt-0.5">Personal Finance · {ACADEMIC_META.studentName}</p>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-input text-muted hover:text-ink"
                aria-label="Close menu"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <ul className="mt-4 space-y-1 flex-1">
              {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
                const active = activePage === id;
                return (
                  <li key={id}>
                    <button
                      type="button"
                      onClick={() => handleSelectPage(id)}
                      aria-current={active ? 'page' : undefined}
                      className={`w-full flex items-center gap-2.5 rounded-input px-3 py-2 text-left text-sm transition-colors ${
                        active
                          ? 'bg-forest text-white font-medium'
                          : 'text-ink hover:bg-forest-tint'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="mt-6 pt-4 border-t border-rule space-y-2">
              <button type="button" onClick={onSave} className="btn-primary w-full text-xs">
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                Save Locally
              </button>
              <button type="button" onClick={onReset} className="btn-secondary w-full text-xs">
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset Defaults
              </button>
            </div>
          </nav>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-72 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen border-r border-rule bg-surface px-5 py-6 overflow-y-auto no-print">
        <div className="pb-5 border-b border-rule">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-brass">
            PERSONAL FINANCE
          </p>
          <button
            type="button"
            onClick={() => handleSelectPage('home')}
            className="mt-1 text-left font-serif text-xl text-ink leading-snug hover:text-forest transition-colors"
          >
            {ACADEMIC_META.projectTitle}
          </button>
          <p className="mt-1 text-xs text-muted leading-snug">
            {ACADEMIC_META.subtitle}
          </p>
        </div>

        <nav className="mt-5 flex-1" aria-label="Main sections">
          <ul className="space-y-1">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const active = activePage === id;
              return (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => handleSelectPage(id)}
                    aria-current={active ? 'page' : undefined}
                    className={`w-full flex items-center gap-2.5 rounded-input px-3 py-2 text-left text-[13px] transition-colors ${
                      active
                        ? 'bg-forest text-white font-medium'
                        : 'text-ink/85 hover:bg-forest-tint hover:text-forest'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="mt-6 pt-4 border-t border-rule space-y-2.5">
          <div className="rounded-input border border-rule bg-canvas px-3 py-2">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">
              Planning Mode
            </p>
            <div className="mt-1 flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-ink">
                {dataModeLabel === 'illustrative' ? 'Explore Scenarios' : 'My Financial Plan'}
              </span>
              <button
                type="button"
                onClick={onToggleDataMode}
                className="text-[11px] font-medium text-forest underline underline-offset-2 hover:text-forest-light"
              >
                Switch
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onSave}
              className="btn-primary px-2.5 py-1.5 text-xs"
              title="Save calculator settings in this browser only"
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              Save
            </button>
            <button
              type="button"
              onClick={onReset}
              className="btn-secondary px-2.5 py-1.5 text-xs"
              title="Restore default financial plan values"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </button>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-secondary w-full px-2.5 py-1.5 text-xs"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            Print / Save Summary PDF
          </button>

          {saveStatus && (
            <p className="text-[11px] text-gain text-center" role="status" aria-live="polite">
              {saveStatus}
            </p>
          )}
          <p className="text-[10px] text-muted leading-snug pt-1">
            All calculations run locally in your browser. Zero external data transmission.
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 px-4 py-6 sm:px-8 sm:py-10 lg:px-12 lg:py-12">
        <div className="mx-auto max-w-5xl">{children}</div>
        <footer className="mx-auto max-w-5xl mt-14 pt-6 border-t border-rule text-xs text-muted flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 no-print">
          <p>{ACADEMIC_META.studentName} · {ACADEMIC_META.projectTitle}</p>
          <p className="hidden md:block italic text-muted/80">Financial discipline today. Financial independence tomorrow.</p>
          <p>Private by design · Calculated locally</p>
        </footer>
      </main>
    </div>
  );
};
