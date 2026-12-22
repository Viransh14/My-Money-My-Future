import { describe, expect, it } from 'vitest';
import {
  calculateBudgetSummary,
  calculateEmergencyFund,
  calculateFutureRoadmap,
  calculateGoalProgress,
  calculateInflation,
  calculateSip,
  validateAllocation,
} from '../src/lib/calculations';
import { DEFAULT_APP_STATE, TOTAL_STUDENT_COSTS } from '../src/data/defaultData';
import type { AllocationItem, BudgetState, FinancialGoal } from '../src/types/finance';

describe('calculateBudgetSummary', () => {
  it('enforces the exact accounting identity on Viransh’s confirmed ₹4,000 personal allowance budget', () => {
    const result = calculateBudgetSummary(DEFAULT_APP_STATE.budget);
    const rhs =
      result.totalActualExpenses +
      result.monthlySavings +
      result.monthlyInvestments +
      result.unallocatedSurplus;
    expect(rhs).toBeCloseTo(result.monthlyIncome, 6);
    expect(result.monthlyIncome).toBe(4000);
    expect(result.totalActualExpenses).toBe(2050);
    expect(result.monthlySavings).toBe(800);
    expect(result.unallocatedSurplus).toBe(1150);
    expect(result.savingsRatePct).toBeCloseTo(20, 4);
    expect(result.expenseRatioPct).toBeCloseTo(51.25, 4);
    expect((result.unallocatedSurplus / result.monthlyIncome) * 100).toBeCloseTo(28.75, 4);
    expect(result.isDeficit).toBe(false);
    // Annualized check
    expect(result.monthlyIncome * 12).toBe(48000);
    expect(result.totalActualExpenses * 12).toBe(24600);
    expect(result.monthlySavings * 12).toBe(9600);
    expect(result.unallocatedSurplus * 12).toBe(13800);
  });

  it('separates family-supported expenditure from personal allowance cleanly', () => {
    const totalKnownMonthly = TOTAL_STUDENT_COSTS.items.reduce((s, it) => s + it.midpointMonthly, 0);
    expect(totalKnownMonthly).toBe(32550);
    expect(totalKnownMonthly * 12).toBe(390600);
    const familyKnown = TOTAL_STUDENT_COSTS.familySupported.reduce((s, it) => s + (it.monthlyEquivalent ?? 0), 0);
    expect(familyKnown).toBe(30500);
    expect(familyKnown * 12).toBe(366000);
  });

  it('handles zero income without NaN or Infinity', () => {
    const budget: BudgetState = {
      monthlyIncome: 0,
      monthlySavings: 1000,
      monthlyInvestments: 500,
      expenses: [
        { id: 'a', category: 'Food', type: 'variable', planned: 2000, actual: 2000, isEssential: true, note: '' },
      ],
    };
    const result = calculateBudgetSummary(budget);
    expect(result.savingsRatePct).toBeNull();
    expect(result.expenseRatioPct).toBeNull();
    expect(result.unallocatedSurplus).toBe(-3500);
    expect(result.isDeficit).toBe(true);
  });

  it('handles zero expenses cleanly', () => {
    const budget: BudgetState = {
      monthlyIncome: 10000,
      monthlySavings: 4000,
      monthlyInvestments: 3000,
      expenses: [],
    };
    const result = calculateBudgetSummary(budget);
    expect(result.totalActualExpenses).toBe(0);
    expect(result.unallocatedSurplus).toBe(3000);
    expect(result.savingsRatePct).toBeCloseTo(70, 4);
  });

  it('shows negative surplus (deficit) without clamping', () => {
    const budget: BudgetState = {
      monthlyIncome: 4000,
      monthlySavings: 800,
      monthlyInvestments: 0,
      expenses: [
        { id: 'a', category: 'Spending', type: 'variable', planned: 4000, actual: 4500, isEssential: true, note: '' },
      ],
    };
    const result = calculateBudgetSummary(budget);
    expect(result.isDeficit).toBe(true);
    expect(result.unallocatedSurplus).toBe(-1300);
  });

  it('handles NaN / negative / extremely large inputs safely', () => {
    const budget: BudgetState = {
      monthlyIncome: Number.NaN,
      monthlySavings: -500,
      monthlyInvestments: 1e15,
      expenses: [
        { id: 'a', category: 'Food', type: 'variable', planned: Number.POSITIVE_INFINITY, actual: -100, isEssential: true, note: '' },
      ],
    };
    const result = calculateBudgetSummary(budget);
    expect(Number.isFinite(result.unallocatedSurplus)).toBe(true);
    expect(result.monthlyIncome).toBe(0);
    expect(result.monthlySavings).toBe(0);
    expect(result.totalActualExpenses).toBe(0);
  });
});

describe('calculateGoalProgress', () => {
  const refDate = new Date('2026-12-22T00:00:00');

  it('calculates remaining gap and pure saving monthly contribution accurately', () => {
    const goal: FinancialGoal = {
      id: 't1',
      name: 'Cert',
      horizon: 'short',
      motivation: '',
      targetAmount: 25000,
      currentSaved: 0,
      targetDate: '2027-12-22',
      priority: 'High',
      suggestedApproach: '',
      expectedAnnualReturnPct: 0,
    };
    const res = calculateGoalProgress(goal, refDate);
    expect(res.remainingGap).toBe(25000);
    expect(res.monthsRemaining).toBe(12);
    expect(res.requiredMonthlySavingNoReturn).toBeCloseTo(2083.33, 2);
  });

  it('distinguishes pure saving from investment-return projection', () => {
    const goal: FinancialGoal = {
      id: 't2',
      name: 'Laptop',
      horizon: 'medium',
      motivation: '',
      targetAmount: 120000,
      currentSaved: 0,
      targetDate: '2028-12-22',
      priority: 'High',
      suggestedApproach: '',
      expectedAnnualReturnPct: 12,
    };
    const res = calculateGoalProgress(goal, refDate);
    expect(res.requiredMonthlySavingNoReturn).toBeCloseTo(5000, 2);
    expect(res.requiredMonthlyWithReturn).toBeCloseTo(4448.82, 0);
  });

  it('handles fully funded goals', () => {
    const goal: FinancialGoal = {
      id: 't3',
      name: 'Done',
      horizon: 'short',
      motivation: '',
      targetAmount: 10000,
      currentSaved: 15000,
      targetDate: '2027-06-01',
      priority: 'Low',
      suggestedApproach: '',
      expectedAnnualReturnPct: 0,
    };
    const res = calculateGoalProgress(goal, refDate);
    expect(res.isFullyFunded).toBe(true);
    expect(res.remainingGap).toBe(0);
    expect(res.progressPct).toBe(100);
    expect(res.requiredMonthlySavingNoReturn).toBe(0);
  });

  it('flags goal dates in the past without returning Infinity or NaN', () => {
    const goal: FinancialGoal = {
      id: 't4',
      name: 'Past',
      horizon: 'short',
      motivation: '',
      targetAmount: 10000,
      currentSaved: 2000,
      targetDate: '2025-01-01',
      priority: 'High',
      suggestedApproach: '',
      expectedAnnualReturnPct: 5,
    };
    const res = calculateGoalProgress(goal, refDate);
    expect(res.isPastDue).toBe(true);
    expect(res.requiredMonthlySavingNoReturn).toBeNull();
    expect(res.requiredMonthlyWithReturn).toBeNull();
  });
});

describe('calculateEmergencyFund', () => {
  it('computes Stage 1 ₹25,000 target completion timeline across target, improved & max strategies', () => {
    const cases: [number, number][] = [
      [800, 32],
      [1500, 17],
      [1950, 13],
    ];
    for (const [contrib, expectedCeiling] of cases) {
      const res = calculateEmergencyFund({
        essentialMonthlyExpenses: 25000,
        targetMonths: 1,
        existingSavings: 0,
        monthlyContribution: contrib,
        actionPlanNote: '',
        useBudgetEssentials: false,
      });
      expect(res.targetAmount).toBe(25000);
      expect(Math.ceil(res.monthsToTarget ?? 0)).toBe(expectedCeiling);
    }
    expect(32 - 17).toBe(15); // Proposed improved strategy is 15 months faster
  });

  it('handles Stage 2 professional 6-month reserve comparisons', () => {
    const res = calculateEmergencyFund({
      essentialMonthlyExpenses: 25000,
      targetMonths: 6,
      existingSavings: 0,
      monthlyContribution: 800,
      actionPlanNote: '',
      useBudgetEssentials: false,
    });
    expect(res.targetAmount).toBe(150000);
    expect(res.threeMonthTarget).toBe(75000);
    expect(res.sixMonthTarget).toBe(150000);
  });

  it('handles zero monthly contribution without Infinity', () => {
    const res = calculateEmergencyFund({
      essentialMonthlyExpenses: 25000,
      targetMonths: 6,
      existingSavings: 0,
      monthlyContribution: 0,
      actionPlanNote: '',
      useBudgetEssentials: false,
    });
    expect(res.monthsToTarget).toBeNull();
    expect(res.remainingGap).toBe(150000);
  });

  it('handles already achieved emergency fund', () => {
    const res = calculateEmergencyFund({
      essentialMonthlyExpenses: 8000,
      targetMonths: 3,
      existingSavings: 30000,
      monthlyContribution: 0,
      actionPlanNote: '',
      useBudgetEssentials: false,
    });
    expect(res.isAchieved).toBe(true);
    expect(res.remainingGap).toBe(0);
    expect(res.monthsToTarget).toBe(0);
    expect(res.fundedPct).toBe(100);
  });
});

describe('validateAllocation', () => {
  it('accepts an allocation totaling exactly 100%', () => {
    const res = validateAllocation(DEFAULT_APP_STATE.allocation);
    expect(res.isValid).toBe(true);
    expect(res.totalPct).toBe(100);
  });

  it('rejects allocations not totaling 100% without silently normalizing', () => {
    const items: AllocationItem[] = [
      { id: '1', instrument: 'A', assetClass: 'Equity', percentage: 60, timeHorizon: '', reasoning: '' },
      { id: '2', instrument: 'B', assetClass: 'Debt & Fixed Income', percentage: 25, timeHorizon: '', reasoning: '' },
    ];
    const res = validateAllocation(items);
    expect(res.isValid).toBe(false);
    expect(res.totalPct).toBe(85);
    expect(res.differencePct).toBe(-15);
  });

  it('rejects negative or invalid percentages', () => {
    const items: AllocationItem[] = [
      { id: '1', instrument: 'A', assetClass: 'Equity', percentage: 110, timeHorizon: '', reasoning: '' },
      { id: '2', instrument: 'B', assetClass: 'Gold', percentage: -10, timeHorizon: '', reasoning: '' },
    ];
    const res = validateAllocation(items);
    expect(res.isValid).toBe(false);
  });
});

describe('calculateSip', () => {
  it('matches reconciled nominal monthly example (P=₹25k, C=₹5k, 10% p.a., 15 yrs)', () => {
    // Regression test: r = 0.10/12, n = 180, end-of-month
    // FV = 2183699.72, Real @ 6% = 911181.60
    const res = calculateSip({
      initialInvestment: 25000,
      monthlyContribution: 5000,
      annualReturnPct: 10,
      years: 15,
      inflationPct: 6,
    });
    expect(res.totalContributions).toBe(925000);
    expect(res.futureValue).toBeCloseTo(2183699.72, 1);
    expect(res.estimatedGrowth).toBeCloseTo(1258699.72, 1);
    expect(res.inflationAdjustedValue).toBeCloseTo(911181.60, 1);
  });

  it('matches manual end-of-month FV calculation for 12% p.a. / 12 mos', () => {
    const res = calculateSip({
      initialInvestment: 10000,
      monthlyContribution: 1000,
      annualReturnPct: 12,
      years: 1,
      inflationPct: 6,
    });
    expect(res.totalContributions).toBe(22000);
    expect(res.futureValue).toBeCloseTo(23950.75, 1);
  });

  it('handles zero return separately without division by zero', () => {
    const res = calculateSip({
      initialInvestment: 10000,
      monthlyContribution: 2000,
      annualReturnPct: 0,
      years: 5,
      inflationPct: 6,
    });
    expect(res.totalContributions).toBe(130000);
    expect(res.futureValue).toBe(130000);
    expect(res.estimatedGrowth).toBe(0);
    expect(res.inflationAdjustedValue).toBeLessThan(130000);
  });

  it('handles negative assumed returns properly', () => {
    const res = calculateSip({
      initialInvestment: 100000,
      monthlyContribution: 0,
      annualReturnPct: -12,
      years: 1,
      inflationPct: 0,
    });
    expect(res.isNegativeReturn).toBe(true);
    expect(res.futureValue).toBeCloseTo(88638.49, 0);
  });

  it('handles zero investment duration', () => {
    const res = calculateSip({
      initialInvestment: 50000,
      monthlyContribution: 5000,
      annualReturnPct: 10,
      years: 0,
      inflationPct: 6,
    });
    expect(res.months).toBe(0);
    expect(res.totalContributions).toBe(50000);
    expect(res.futureValue).toBe(50000);
  });
});

describe('calculateInflation', () => {
  it('computes future cost using standard compounding formula', () => {
    const res = calculateInflation({ currentCost: 100000, inflationRatePct: 6, years: 10 });
    expect(res.futureCost).toBeCloseTo(179084.77, 1);
    expect(res.increasePct).toBeCloseTo(79.08, 1);
  });

  it('handles zero years safely', () => {
    const res = calculateInflation({ currentCost: 50000, inflationRatePct: 7, years: 0 });
    expect(res.futureCost).toBe(50000);
    expect(res.cumulativeIncrease).toBe(0);
  });
});

describe('calculateFutureRoadmap', () => {
  it('starts at age 19 with ₹0 salary during college ages 19–21 and ₹14L at graduation age 22', () => {
    const res = calculateFutureRoadmap(DEFAULT_APP_STATE.future);
    expect(res.rows.length).toBe(17); // ages 19..35 inclusive
    expect(res.rows[0].age).toBe(19);
    expect(res.rows[0].grossAnnualSalary).toBe(0);
    expect(res.rows[2].age).toBe(21);
    expect(res.rows[2].grossAnnualSalary).toBe(0);
    const gradRow = res.rows.find((r) => r.age === 22)!;
    expect(gradRow.grossAnnualSalary).toBe(1400000);
    expect(gradRow.estimatedTakeHomeAnnual).toBeCloseTo(1400000 * 0.80, 2);
    expect(res.finalAge).toBe(35);
    expect(res.finalNetWorth).toBeGreaterThan(res.totalContributions);
  });
});
