import { DEFAULT_APP_STATE } from '../data/defaultData';
import type { AppState } from '../types/finance';

const STORAGE_KEY = 'my_money_my_future_bamgt221_v3';

export function isLocalStorageAvailable(): boolean {
  try {
    const testKey = '__mmmf_storage_check__';
    window.localStorage.setItem(testKey, '1');
    window.localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

export function loadAppState(): AppState {
  if (!isLocalStorageAvailable()) return DEFAULT_APP_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_APP_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      ...DEFAULT_APP_STATE,
      ...parsed,
      budget: {
        ...DEFAULT_APP_STATE.budget,
        ...(parsed.budget ?? {}),
        expenses: Array.isArray(parsed.budget?.expenses)
          ? parsed.budget.expenses
          : DEFAULT_APP_STATE.budget.expenses,
      },
      goals: Array.isArray(parsed.goals) ? parsed.goals : DEFAULT_APP_STATE.goals,
      emergency: {
        ...DEFAULT_APP_STATE.emergency,
        ...(parsed.emergency ?? {}),
      },
      allocation: Array.isArray(parsed.allocation)
        ? parsed.allocation
        : DEFAULT_APP_STATE.allocation,
      sip: {
        ...DEFAULT_APP_STATE.sip,
        ...(parsed.sip ?? {}),
      },
      future: {
        ...DEFAULT_APP_STATE.future,
        ...(parsed.future ?? {}),
      },
      inflation: {
        ...DEFAULT_APP_STATE.inflation,
        ...(parsed.inflation ?? {}),
      },
      insuranceChecklist: Array.isArray(parsed.insuranceChecklist)
        ? parsed.insuranceChecklist
        : DEFAULT_APP_STATE.insuranceChecklist,
      reflections: {
        ...DEFAULT_APP_STATE.reflections,
        ...(parsed.reflections ?? {}),
        actions: Array.isArray(parsed.reflections?.actions)
          ? parsed.reflections.actions
          : DEFAULT_APP_STATE.reflections.actions,
      },
    };
  } catch {
    return DEFAULT_APP_STATE;
  }
}

export function saveAppState(state: AppState): { ok: boolean; savedAt: string | null } {
  if (!isLocalStorageAvailable()) {
    return { ok: false, savedAt: null };
  }
  try {
    const timestamp = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    const payload: AppState = { ...state, lastSavedAt: timestamp };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    return { ok: true, savedAt: timestamp };
  } catch {
    return { ok: false, savedAt: null };
  }
}

export function clearAppState(): void {
  if (!isLocalStorageAvailable()) return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}
