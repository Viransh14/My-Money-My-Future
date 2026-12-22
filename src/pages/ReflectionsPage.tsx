import React from 'react';
import { CheckCircle2, Plus, Trash2 } from 'lucide-react';
import { REFLECTION_PROMPTS } from '../data/defaultData';
import { countWords } from '../lib/format';
import type { ReflectionState } from '../types/finance';
import { PageHeader } from '../components/ui/SectionPrimitives';

interface ReflectionsPageProps {
  reflections: ReflectionState;
  onChange: (reflections: ReflectionState) => void;
}

export const ReflectionsPage: React.FC<ReflectionsPageProps> = ({ reflections, onChange }) => {
  const words = countWords(reflections.reflectionText);
  const inSweetSpot = words >= 150 && words <= 200;

  const toggleAction = (id: string) => {
    onChange({
      ...reflections,
      actions: reflections.actions.map((a) => (a.id === id ? { ...a, adopted: !a.adopted } : a)),
    });
  };

  const updateAction = (id: string, field: 'habit' | 'timeframe', value: string) => {
    onChange({
      ...reflections,
      actions: reflections.actions.map((a) => (a.id === id ? { ...a, [field]: value } : a)),
    });
  };

  const addAction = () => {
    onChange({
      ...reflections,
      actions: [
        ...reflections.actions,
        { id: `act-${Date.now()}`, habit: 'Add a practical financial habit you want to build', timeframe: 'Ongoing', adopted: false },
      ],
    });
  };

  const removeAction = (id: string) => {
    onChange({
      ...reflections,
      actions: reflections.actions.filter((a) => a.id !== id),
    });
  };

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Personal Financial Journal"
        title="Key Reflections and Learnings"
        description="A quiet space to record what you are learning about money, how your financial perspective is evolving, the habits you want to develop, and decisions you aim to improve over time."
        showIllustrativeBadge={false}
      />

      {/* Reflection Prompts */}
      <section className="editorial-card p-6">
        <h2 className="text-lg font-serif text-ink mb-3">Reflection Prompts</h2>
        <ol className="list-decimal pl-5 space-y-2 text-sm text-ink/90 leading-relaxed">
          {REFLECTION_PROMPTS.map((q) => (
            <li key={q}>{q}</li>
          ))}
        </ol>
      </section>

      {/* Editable Journal Entry + Live Word Counter */}
      <section className="editorial-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label htmlFor="reflection-editor" className="text-lg font-serif text-ink">
            Journal Entry
          </label>
          <span
            role="status"
            aria-live="polite"
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium tabular-nums border ${
              inSweetSpot
                ? 'bg-gain-tint border-gain/35 text-gain'
                : 'bg-canvas border-rule text-muted'
            }`}
          >
            {inSweetSpot && <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
            {words} {words === 1 ? 'word' : 'words'}
          </span>
        </div>

        <textarea
          id="reflection-editor"
          rows={9}
          value={reflections.reflectionText}
          onChange={(e) => onChange({ ...reflections, reflectionText: e.target.value })}
          placeholder="Record your thoughts on what you have learned about money, how your perspective is evolving, progress toward financial independence, and one practical decision you want to improve..."
          className="field-input text-sm sm:text-base leading-relaxed font-serif"
        />
        <p className="text-xs text-muted">
          Notes stay private in your browser when you click <strong>Save</strong> in the sidebar.
        </p>
      </section>

      {/* Action Checklist */}
      <section className="editorial-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-serif text-ink">Financial Habits Checklist</h2>
            <p className="text-xs text-muted mt-0.5">
              Track habits as you genuinely adopt them — nothing is checked off automatically.
            </p>
          </div>
          <button type="button" onClick={addAction} className="btn-secondary text-xs py-1.5 px-3">
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add Habit
          </button>
        </div>

        <ul className="space-y-3">
          {reflections.actions.map((action) => (
            <li key={action.id} className="flex flex-wrap sm:flex-nowrap items-start gap-3 rounded-input border border-rule bg-canvas/50 p-3">
              <input
                type="checkbox"
                checked={action.adopted}
                onChange={() => toggleAction(action.id)}
                aria-label={`Mark habit as adopted: ${action.habit}`}
                className="mt-2 h-4 w-4 rounded border-rule text-forest focus:ring-forest"
              />
              <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-2 min-w-[200px]">
                <input
                  type="text"
                  value={action.habit}
                  onChange={(e) => updateAction(action.id, 'habit', e.target.value)}
                  aria-label="Habit description"
                  className="field-input sm:col-span-2 text-xs py-1.5"
                />
                <input
                  type="text"
                  value={action.timeframe}
                  onChange={(e) => updateAction(action.id, 'timeframe', e.target.value)}
                  aria-label="Habit timeframe"
                  className="field-input text-xs py-1.5"
                />
              </div>
              <button
                type="button"
                onClick={() => removeAction(action.id)}
                className="p-1.5 text-muted hover:text-loss"
                aria-label="Delete habit"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};
