import React, { useEffect, useState } from 'react';
import { AppShell } from './components/layout/AppShell';
import { DEFAULT_APP_STATE } from './data/defaultData';
import { clearAppState, loadAppState, saveAppState } from './lib/storage';
import { HomePage } from './pages/HomePage';
import { GoalsPage } from './pages/GoalsPage';
import { BudgetPage } from './pages/BudgetPage';
import { EmergencyFundPage } from './pages/EmergencyFundPage';
import { InvestmentsPage } from './pages/InvestmentsPage';
import { InsurancePage } from './pages/InsurancePage';
import { FuturePage } from './pages/FuturePage';
import { ReflectionsPage } from './pages/ReflectionsPage';
import { ReferencesPage } from './pages/ReferencesPage';
import type { AppState, PageId } from './types/finance';

export const App: React.FC = () => {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [activePage, setActivePage] = useState<PageId>('home');
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  useEffect(() => {
    const validPages: PageId[] = [
      'home', 'goals', 'budget', 'emergency', 'investments',
      'insurance', 'future', 'reflections', 'references',
    ];
    const applyHash = () => {
      const hash = window.location.hash.replace('#', '') as PageId;
      if (validPages.includes(hash)) {
        setActivePage(hash);
      }
    };
    applyHash();
    window.addEventListener('hashchange', applyHash);
    return () => window.removeEventListener('hashchange', applyHash);
  }, []);

  const handleNavigate = (page: PageId) => {
    setActivePage(page);
    try {
      window.history.replaceState(null, '', `#${page}`);
    } catch {
      // Safe fallback inside restricted iframes
    }
  };

  const handleSave = () => {
    const result = saveAppState(state);
    if (result.ok && result.savedAt) {
      setState((prev) => ({ ...prev, lastSavedAt: result.savedAt }));
      setSaveStatus(`Saved locally at ${result.savedAt}`);
    } else {
      setSaveStatus('Browser storage unavailable in this context');
    }
    window.setTimeout(() => setSaveStatus(null), 4000);
  };

  const handleReset = () => {
    clearAppState();
    setState(DEFAULT_APP_STATE);
    setSaveStatus('Restored default plan values');
    window.setTimeout(() => setSaveStatus(null), 4000);
  };

  const isIllustrative = state.dataModeLabel === 'illustrative';

  return (
    <AppShell
      activePage={activePage}
      onNavigate={handleNavigate}
      dataModeLabel={state.dataModeLabel}
      onToggleDataMode={() =>
        setState((prev) => ({
          ...prev,
          dataModeLabel: prev.dataModeLabel === 'illustrative' ? 'personal' : 'illustrative',
        }))
      }
      onSave={handleSave}
      onReset={handleReset}
      saveStatus={saveStatus}
    >
      {activePage === 'home' && (
        <HomePage
          state={state}
          onUpdateVision={(visionStatement) =>
            setState((prev) => ({
              ...prev,
              reflections: { ...prev.reflections, visionStatement },
            }))
          }
          onNavigate={handleNavigate}
        />
      )}
      {activePage === 'goals' && (
        <GoalsPage
          goals={state.goals}
          isIllustrative={isIllustrative}
          onChange={(goals) => setState((prev) => ({ ...prev, goals }))}
        />
      )}
      {activePage === 'budget' && (
        <BudgetPage
          budget={state.budget}
          isIllustrative={isIllustrative}
          onChange={(budget) => setState((prev) => ({ ...prev, budget }))}
        />
      )}
      {activePage === 'emergency' && (
        <EmergencyFundPage
          emergency={state.emergency}
          budget={state.budget}
          isIllustrative={isIllustrative}
          onChange={(emergency) => setState((prev) => ({ ...prev, emergency }))}
        />
      )}
      {activePage === 'investments' && (
        <InvestmentsPage
          allocation={state.allocation}
          sip={state.sip}
          isIllustrative={isIllustrative}
          onChangeAllocation={(allocation) => setState((prev) => ({ ...prev, allocation }))}
          onChangeSip={(sip) => setState((prev) => ({ ...prev, sip }))}
        />
      )}
      {activePage === 'insurance' && (
        <InsurancePage
          checklist={state.insuranceChecklist}
          isIllustrative={isIllustrative}
          onChange={(insuranceChecklist) => setState((prev) => ({ ...prev, insuranceChecklist }))}
        />
      )}
      {activePage === 'future' && (
        <FuturePage
          future={state.future}
          inflation={state.inflation}
          isIllustrative={isIllustrative}
          onChangeFuture={(future) => setState((prev) => ({ ...prev, future }))}
          onChangeInflation={(inflation) => setState((prev) => ({ ...prev, inflation }))}
        />
      )}
      {activePage === 'reflections' && (
        <ReflectionsPage
          reflections={state.reflections}
          onChange={(reflections) => setState((prev) => ({ ...prev, reflections }))}
        />
      )}
      {activePage === 'references' && <ReferencesPage />}
    </AppShell>
  );
};

export default App;
