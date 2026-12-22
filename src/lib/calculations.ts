import type {
  AllocationItem,
  BudgetState,
  EmergencyFundState,
  FinancialGoal,
  FuturePlanState,
  InflationState,
  SipState,
} from '../types/finance';

export const MAX_MONETARY_INPUT = 100_00_00_000; // ₹100 Cr safety bound

function cleanNonNegative(n: number): number {
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(n, MAX_MONETARY_INPUT);
}

/* ============================================================================
 * 1. Monthly Budget & Accounting Calculations
 *    Accounting identity: Income = Expenses + Savings + Investments + Surplus
 * ============================================================================ */

export interface BudgetSummary {
  monthlyIncome: number;
  fixedPlanned: number;
  variablePlanned: number;
  fixedActual: number;
  variableActual: number;
  essentialPlanned: number;
  essentialActual: number;
  totalPlannedExpenses: number;
  totalActualExpenses: number;
  monthlySavings: number;
  monthlyInvestments: number;
  totalAllocatedOutflows: number; // actual expenses + savings + investments
  unallocatedSurplus: number; // can be negative (deficit)
  plannedSurplus: number;
  savingsRatePct: number | null; // null when income <= 0
  expenseRatioPct: number | null;
  needsSharePct: number | null;
  wantsSharePct: number | null;
  savingsSharePct: number | null;
  isDeficit: boolean;
  observations: string[];
}

export function calculateBudgetSummary(budget: BudgetState): BudgetSummary {
  const monthlyIncome = cleanNonNegative(budget.monthlyIncome);
  const monthlySavings = cleanNonNegative(budget.monthlySavings);
  const monthlyInvestments = cleanNonNegative(budget.monthlyInvestments);

  let fixedPlanned = 0;
  let variablePlanned = 0;
  let fixedActual = 0;
  let variableActual = 0;
  let essentialPlanned = 0;
  let essentialActual = 0;

  for (const item of budget.expenses) {
    const planned = cleanNonNegative(item.planned);
    const actual = cleanNonNegative(item.actual);
    if (item.type === 'fixed') {
      fixedPlanned += planned;
      fixedActual += actual;
    } else {
      variablePlanned += planned;
      variableActual += actual;
    }
    if (item.isEssential) {
      essentialPlanned += planned;
      essentialActual += actual;
    }
  }

  const totalPlannedExpenses = fixedPlanned + variablePlanned;
  const totalActualExpenses = fixedActual + variableActual;
  const totalSavingsAndInvestments = monthlySavings + monthlyInvestments;
  const totalAllocatedOutflows = totalActualExpenses + totalSavingsAndInvestments;

  // Accounting identity: Income = Expenses + Savings + Investments + Unallocated Surplus
  const unallocatedSurplus = monthlyIncome - totalAllocatedOutflows;
  const plannedSurplus = monthlyIncome - (totalPlannedExpenses + totalSavingsAndInvestments);

  const hasIncome = monthlyIncome > 0;
  const savingsRatePct = hasIncome ? (totalSavingsAndInvestments / monthlyIncome) * 100 : null;
  const expenseRatioPct = hasIncome ? (totalActualExpenses / monthlyIncome) * 100 : null;

  const discretionaryActual = Math.max(0, totalActualExpenses - essentialActual);
  const needsSharePct = hasIncome ? (essentialActual / monthlyIncome) * 100 : null;
  const wantsSharePct = hasIncome ? (discretionaryActual / monthlyIncome) * 100 : null;
  const savingsSharePct = savingsRatePct;

  const observations: string[] = [];
  if (!hasIncome) {
    observations.push('Enter a positive monthly income or allowance to compute savings ratios and percentages.');
  } else {
    if (unallocatedSurplus < 0) {
      observations.push(
        `Current allocations exceed monthly income by ₹${Math.round(Math.abs(unallocatedSurplus)).toLocaleString('en-IN')}. Review variable spending or trim contributions until the deficit closes.`
      );
    } else if (unallocatedSurplus > monthlyIncome * 0.15) {
      observations.push(
        `${((unallocatedSurplus / monthlyIncome) * 100).toFixed(1)}% of income remains unallocated. Consider directing part of this surplus toward an emergency fund or a specific goal.`
      );
    } else if (unallocatedSurplus >= 0) {
      observations.push(
        'All outflows fit within available income with a modest buffer left unallocated.'
      );
    }

    if (savingsRatePct !== null) {
      if (savingsRatePct >= 20) {
        observations.push(
          `Combined savings and investments reach ${savingsRatePct.toFixed(1)}% of income, meeting or exceeding the illustrative 20% benchmark.`
        );
      } else {
        observations.push(
          `Combined savings and investments are ${savingsRatePct.toFixed(1)}% of income. Students with high essential academic or hostel costs often start smaller and scale up after graduation.`
        );
      }
    }

    const overspent = budget.expenses.filter((e) => cleanNonNegative(e.actual) > cleanNonNegative(e.planned));
    if (overspent.length > 0) {
      const names = overspent.map((e) => e.category).join(', ');
      observations.push(`Actual spending exceeded planned amounts in: ${names}.`);
    } else if (totalPlannedExpenses > 0 && totalActualExpenses <= totalPlannedExpenses) {
      observations.push('All expense categories are currently at or below their planned budgets.');
    }
  }

  return {
    monthlyIncome,
    fixedPlanned,
    variablePlanned,
    fixedActual,
    variableActual,
    essentialPlanned,
    essentialActual,
    totalPlannedExpenses,
    totalActualExpenses,
    monthlySavings,
    monthlyInvestments,
    totalAllocatedOutflows,
    unallocatedSurplus,
    plannedSurplus,
    savingsRatePct,
    expenseRatioPct,
    needsSharePct,
    wantsSharePct,
    savingsSharePct,
    isDeficit: unallocatedSurplus < 0,
    observations,
  };
}

/* ============================================================================
 * 2. SMART Financial Goal Calculations
 * ============================================================================ */

export interface GoalCalculationResult {
  remainingGap: number;
  progressPct: number;
  monthsRemaining: number; // 0 if today or past
  isPastDue: boolean;
  isFullyFunded: boolean;
  requiredMonthlySavingNoReturn: number | null; // null if past due and gap > 0
  requiredMonthlyWithReturn: number | null; // null if past due and gap > 0
  projectedSavedAtTargetWithZero: number;
  usedReturnPct: number;
  statusMessage: string;
}

export function monthsBetweenDates(fromDate: Date, targetDateStr: string): number {
  const target = new Date(`${targetDateStr}T00:00:00`);
  if (Number.isNaN(target.getTime())) return 0;
  const diffMs = target.getTime() - fromDate.getTime();
  if (diffMs <= 0) return 0;
  // Use average Gregorian month length (30.4375 days)
  return Math.max(0, Math.round(diffMs / (1000 * 60 * 60 * 24 * 30.4375)));
}

export function calculateGoalProgress(
  goal: FinancialGoal,
  referenceDate: Date = new Date('2026-12-22T00:00:00')
): GoalCalculationResult {
  const target = cleanNonNegative(goal.targetAmount);
  const saved = cleanNonNegative(goal.currentSaved);
  const remainingGap = Math.max(0, target - saved);
  const progressPct = target > 0 ? Math.min(100, (saved / target) * 100) : saved > 0 ? 100 : 0;
  const isFullyFunded = target > 0 && saved >= target;

  const targetDateObj = new Date(`${goal.targetDate}T00:00:00`);
  const isValidDate = !Number.isNaN(targetDateObj.getTime());
  const monthsRemaining = isValidDate ? monthsBetweenDates(referenceDate, goal.targetDate) : 0;
  const isPastDue = isValidDate && targetDateObj.getTime() < referenceDate.getTime() && !isFullyFunded;

  const annualReturnPct = Number.isFinite(goal.expectedAnnualReturnPct)
    ? Math.max(-50, Math.min(50, goal.expectedAnnualReturnPct))
    : 0;
  // Nominal monthly rate convention: r = annualRate / 12
  const monthlyRate = annualReturnPct / 100 / 12;

  if (isFullyFunded) {
    return {
      remainingGap: 0,
      progressPct: 100,
      monthsRemaining,
      isPastDue: false,
      isFullyFunded: true,
      requiredMonthlySavingNoReturn: 0,
      requiredMonthlyWithReturn: 0,
      projectedSavedAtTargetWithZero: saved,
      usedReturnPct: annualReturnPct,
      statusMessage: 'Target fully funded.',
    };
  }

  if (target === 0) {
    return {
      remainingGap: 0,
      progressPct: 0,
      monthsRemaining,
      isPastDue: false,
      isFullyFunded: false,
      requiredMonthlySavingNoReturn: 0,
      requiredMonthlyWithReturn: 0,
      projectedSavedAtTargetWithZero: saved,
      usedReturnPct: annualReturnPct,
      statusMessage: 'Enter a target amount above ₹0 to calculate contributions.',
    };
  }

  if (!isValidDate || monthsRemaining <= 0) {
    return {
      remainingGap,
      progressPct,
      monthsRemaining: 0,
      isPastDue: true,
      isFullyFunded: false,
      requiredMonthlySavingNoReturn: null,
      requiredMonthlyWithReturn: null,
      projectedSavedAtTargetWithZero: saved,
      usedReturnPct: annualReturnPct,
      statusMessage: isPastDue
        ? 'Target date is in the past. Update the date to compute a monthly plan.'
        : 'Target date is within the current month; full remaining gap is due now.',
    };
  }

  const requiredMonthlySavingNoReturn = remainingGap / monthsRemaining;

  let requiredMonthlyWithReturn = requiredMonthlySavingNoReturn;
  if (Math.abs(monthlyRate) > 1e-10) {
    const compoundFactor = Math.pow(1 + monthlyRate, monthsRemaining);
    const futureValueOfCurrent = saved * compoundFactor;
    const netGapAtTarget = target - futureValueOfCurrent;
    if (netGapAtTarget <= 0) {
      requiredMonthlyWithReturn = 0;
    } else {
      const annuityFactor = (compoundFactor - 1) / monthlyRate;
      requiredMonthlyWithReturn = annuityFactor > 0 ? netGapAtTarget / annuityFactor : netGapAtTarget / monthsRemaining;
    }
  }

  return {
    remainingGap,
    progressPct,
    monthsRemaining,
    isPastDue: false,
    isFullyFunded: false,
    requiredMonthlySavingNoReturn,
    requiredMonthlyWithReturn: Math.max(0, requiredMonthlyWithReturn),
    projectedSavedAtTargetWithZero: saved,
    usedReturnPct: annualReturnPct,
    statusMessage: `${monthsRemaining} ${monthsRemaining === 1 ? 'month' : 'months'} remaining until target date.`,
  };
}

/* ============================================================================
 * 3. Emergency Fund Calculations
 *    Formula: Emergency fund target = Essential monthly expenses × Target months
 * ============================================================================ */

export interface EmergencyFundResult {
  essentialMonthlyExpenses: number;
  targetMonths: number;
  targetAmount: number;
  existingSavings: number;
  remainingGap: number;
  fundedPct: number;
  monthsToTarget: number | null; // null if contribution <= 0 and gap > 0
  threeMonthTarget: number;
  sixMonthTarget: number;
  threeMonthGap: number;
  sixMonthGap: number;
  isAchieved: boolean;
  statusMessage: string;
}

export function calculateEmergencyFund(state: EmergencyFundState): EmergencyFundResult {
  const essential = cleanNonNegative(state.essentialMonthlyExpenses);
  const targetMonths = Number.isFinite(state.targetMonths) ? Math.max(0, Math.min(36, state.targetMonths)) : 0;
  const existing = cleanNonNegative(state.existingSavings);
  const contribution = cleanNonNegative(state.monthlyContribution);

  const targetAmount = essential * targetMonths;
  const remainingGap = Math.max(0, targetAmount - existing);
  const fundedPct = targetAmount > 0 ? Math.min(100, (existing / targetAmount) * 100) : existing > 0 ? 100 : 0;
  const isAchieved = targetAmount > 0 && existing >= targetAmount;

  let monthsToTarget: number | null = 0;
  let statusMessage = '';

  if (targetAmount === 0) {
    monthsToTarget = 0;
    statusMessage = 'Enter essential monthly expenses and target months to determine your reserve.';
  } else if (isAchieved) {
    monthsToTarget = 0;
    statusMessage = 'Emergency fund target is already fully funded.';
  } else if (contribution <= 0) {
    monthsToTarget = null;
    statusMessage = 'With ₹0 monthly contribution, the remaining gap cannot be closed on a schedule.';
  } else {
    monthsToTarget = remainingGap / contribution;
    statusMessage = `At ₹${Math.round(contribution).toLocaleString('en-IN')}/month (excluding interest), full funding takes approximately ${Math.ceil(monthsToTarget)} months.`;
  }

  const threeMonthTarget = essential * 3;
  const sixMonthTarget = essential * 6;

  return {
    essentialMonthlyExpenses: essential,
    targetMonths,
    targetAmount,
    existingSavings: existing,
    remainingGap,
    fundedPct,
    monthsToTarget,
    threeMonthTarget,
    sixMonthTarget,
    threeMonthGap: Math.max(0, threeMonthTarget - existing),
    sixMonthGap: Math.max(0, sixMonthTarget - existing),
    isAchieved,
    statusMessage,
  };
}

/* ============================================================================
 * 4. Investment Allocation Validation (Never silently normalize!)
 * ============================================================================ */

export interface AllocationValidation {
  totalPct: number;
  isValid: boolean;
  differencePct: number;
  message: string;
}

export function validateAllocation(items: AllocationItem[]): AllocationValidation {
  let totalPct = 0;
  let hasNegativeOrInvalid = false;

  for (const item of items) {
    if (!Number.isFinite(item.percentage) || item.percentage < 0 || item.percentage > 100) {
      hasNegativeOrInvalid = true;
    } else {
      totalPct += item.percentage;
    }
  }

  const roundedTotal = Math.round(totalPct * 100) / 100;
  const differencePct = Math.round((roundedTotal - 100) * 100) / 100;

  if (hasNegativeOrInvalid) {
    return {
      totalPct: roundedTotal,
      isValid: false,
      differencePct,
      message: 'Every allocation percentage must be between 0% and 100%.',
    };
  }

  if (Math.abs(differencePct) < 0.01) {
    return {
      totalPct: 100,
      isValid: true,
      differencePct: 0,
      message: 'Allocation totals exactly 100%.',
    };
  }

  return {
    totalPct: roundedTotal,
    isValid: false,
    differencePct,
    message:
      differencePct > 0
        ? `Allocation totals ${roundedTotal.toFixed(1)}% (${differencePct.toFixed(1)}% over 100%). Adjust percentages manually — values are not auto-normalized.`
        : `Allocation totals ${roundedTotal.toFixed(1)}% (${Math.abs(differencePct).toFixed(1)}% below 100%). Allocate the remaining amount to reach 100%.`,
  };
}

/* ============================================================================
 * 5. Compound Growth & SIP Calculator (End-of-month contributions)
 *    Convention: monthly rate r = annualReturnPct / 100 / 12 (nominal monthly)
 *    FV = P(1+r)^n + C * [((1+r)^n - 1) / r]    when r != 0
 *    FV = P + C * n                              when r == 0
 * ============================================================================ */

export interface SipPoint {
  year: number;
  month: number;
  totalContributions: number;
  futureValue: number;
  realValue: number;
  gain: number;
}

export interface SipResult {
  totalContributions: number;
  futureValue: number;
  estimatedGrowth: number;
  inflationAdjustedValue: number;
  monthlyRatePct: number;
  months: number;
  isNegativeReturn: boolean;
  series: SipPoint[];
}

export function calculateSip(state: SipState): SipResult {
  const P = cleanNonNegative(state.initialInvestment);
  const C = cleanNonNegative(state.monthlyContribution);
  const annualReturnPct = Number.isFinite(state.annualReturnPct)
    ? Math.max(-50, Math.min(50, state.annualReturnPct))
    : 0;
  const years = Number.isFinite(state.years) ? Math.max(0, Math.min(60, state.years)) : 0;
  const inflationPct = Number.isFinite(state.inflationPct)
    ? Math.max(0, Math.min(30, state.inflationPct))
    : 0;

  const n = Math.round(years * 12);
  // Disclosed convention: nominal annual rate divided by 12 monthly compounding periods
  const r = annualReturnPct / 100 / 12;
  const infRate = inflationPct / 100;

  const computeAtMonth = (m: number): number => {
    if (m <= 0) return P;
    if (Math.abs(r) < 1e-12) {
      return P + C * m;
    }
    const factor = Math.pow(1 + r, m);
    return P * factor + C * ((factor - 1) / r);
  };

  const series: SipPoint[] = [];
  const totalYears = Math.ceil(n / 12);

  // Include Year 0 point
  series.push({
    year: 0,
    month: 0,
    totalContributions: P,
    futureValue: P,
    realValue: P,
    gain: 0,
  });

  if (n > 0) {
    for (let y = 1; y <= totalYears; y++) {
      const m = Math.min(y * 12, n);
      const tYears = m / 12;
      const contrib = P + C * m;
      const fv = computeAtMonth(m);
      const real = infRate > 0 ? fv / Math.pow(1 + infRate, tYears) : fv;
      series.push({
        year: Number(tYears.toFixed(1)),
        month: m,
        totalContributions: contrib,
        futureValue: fv,
        realValue: real,
        gain: fv - contrib,
      });
    }
  }

  const totalContributions = P + C * n;
  const futureValue = computeAtMonth(n);
  const estimatedGrowth = futureValue - totalContributions;
  const tFinal = n / 12;
  const inflationAdjustedValue = infRate > 0 ? futureValue / Math.pow(1 + infRate, tFinal) : futureValue;

  return {
    totalContributions,
    futureValue,
    estimatedGrowth,
    inflationAdjustedValue,
    monthlyRatePct: r * 100,
    months: n,
    isNegativeReturn: annualReturnPct < 0,
    series,
  };
}

/* ============================================================================
 * 6. Inflation Calculator
 *    Formula: Future cost = Current cost × (1 + Inflation rate)^Years
 * ============================================================================ */

export interface InflationResult {
  currentCost: number;
  futureCost: number;
  purchasingPowerOfTodayRupee: number;
  cumulativeIncrease: number;
  increasePct: number;
}

export function calculateInflation(state: InflationState): InflationResult {
  const currentCost = cleanNonNegative(state.currentCost);
  const rate = Number.isFinite(state.inflationRatePct)
    ? Math.max(-20, Math.min(50, state.inflationRatePct)) / 100
    : 0;
  const years = Number.isFinite(state.years) ? Math.max(0, Math.min(80, state.years)) : 0;

  const factor = Math.pow(1 + rate, years);
  const futureCost = currentCost * factor;
  const cumulativeIncrease = futureCost - currentCost;
  const increasePct = currentCost > 0 ? (cumulativeIncrease / currentCost) * 100 : 0;
  const purchasingPowerOfTodayRupee = factor > 0 ? currentCost / factor : 0;

  return {
    currentCost,
    futureCost,
    purchasingPowerOfTodayRupee,
    cumulativeIncrease,
    increasePct,
  };
}

/* ============================================================================
 * 7. Future Financial Roadmap (Year-by-Year Projection)
 *    Distinguishes gross annual salary from estimated take-home income.
 *    Does NOT assume a specific statutory tax regime.
 * ============================================================================ */

export interface RoadmapYearRow {
  yearIndex: number;
  age: number;
  grossAnnualSalary: number;
  estimatedTakeHomeAnnual: number;
  annualEssentialExpenses: number;
  annualLifestyleExpenses: number;
  totalAnnualExpenses: number;
  annualSavingsContribution: number;
  unallocatedCashflow: number;
  projectedAssets: number;
  liabilities: number;
  projectedNetWorth: number;
}

export interface RoadmapSummary {
  rows: RoadmapYearRow[];
  finalAge: number;
  finalNetWorth: number;
  totalContributions: number;
  finalAnnualExpenses: number;
}

export function calculateFutureRoadmap(state: FuturePlanState): RoadmapSummary {
  const startAge = Math.max(16, Math.min(80, Math.round(Number.isFinite(state.currentAge) ? state.currentAge : 19)));
  const gradAge = Math.max(startAge, Math.min(85, Math.round(Number.isFinite(state.graduationAge) ? (state.graduationAge as number) : startAge)));
  const endAge = Math.max(startAge, Math.min(90, Math.round(Number.isFinite(state.targetAge) ? state.targetAge : 35)));
  const horizonYears = endAge - startAge;

  const baseGross = cleanNonNegative(state.grossAnnualSalary);
  const takeHomeRatio = Number.isFinite(state.estimatedTakeHomeRatioPct)
    ? Math.max(0, Math.min(100, state.estimatedTakeHomeRatioPct)) / 100
    : 0.80;
  const salaryGrowth = Number.isFinite(state.salaryGrowthPct)
    ? Math.max(-20, Math.min(40, state.salaryGrowthPct)) / 100
    : 0;
  const baseEssentialAnnual = cleanNonNegative(state.monthlyEssentialExpenses) * 12;
  const baseLifestyleAnnual = cleanNonNegative(state.monthlyLifestyleExpenses) * 12;
  const expInflation = Number.isFinite(state.expenseInflationPct)
    ? Math.max(0, Math.min(25, state.expenseInflationPct)) / 100
    : 0;
  const savingsRate = Number.isFinite(state.savingsAndInvestmentRatePct)
    ? Math.max(0, Math.min(95, state.savingsAndInvestmentRatePct)) / 100
    : 0;
  const portfolioReturn = Number.isFinite(state.expectedPortfolioReturnPct)
    ? Math.max(-30, Math.min(35, state.expectedPortfolioReturnPct)) / 100
    : 0;

  let assets = cleanNonNegative(state.existingAssets);
  const liabilities = cleanNonNegative(state.existingLiabilities);
  let totalContributions = 0;

  const rows: RoadmapYearRow[] = [];

  for (let i = 0; i <= horizonYears; i++) {
    const age = startAge + i;
    const isWorking = age >= gradAge;
    const workYears = Math.max(0, age - gradAge);
    const grossAnnualSalary = isWorking ? baseGross * Math.pow(1 + salaryGrowth, workYears) : 0;
    const estimatedTakeHomeAnnual = grossAnnualSalary * takeHomeRatio;
    const annualEssentialExpenses = isWorking ? baseEssentialAnnual * Math.pow(1 + expInflation, workYears) : 0;
    const annualLifestyleExpenses = isWorking ? baseLifestyleAnnual * Math.pow(1 + expInflation, workYears) : 0;
    const totalAnnualExpenses = annualEssentialExpenses + annualLifestyleExpenses;

    const availableAfterExpenses = Math.max(0, estimatedTakeHomeAnnual - totalAnnualExpenses);
    const intendedContribution = estimatedTakeHomeAnnual * savingsRate;
    const annualSavingsContribution = !isWorking ? 0 : Math.min(intendedContribution, availableAfterExpenses);
    const unallocatedCashflow = estimatedTakeHomeAnnual - totalAnnualExpenses - annualSavingsContribution;

    if (isWorking) {
      assets = assets * (1 + portfolioReturn) + annualSavingsContribution;
      totalContributions += annualSavingsContribution;
    }

    rows.push({
      yearIndex: i,
      age,
      grossAnnualSalary,
      estimatedTakeHomeAnnual,
      annualEssentialExpenses,
      annualLifestyleExpenses,
      totalAnnualExpenses,
      annualSavingsContribution,
      unallocatedCashflow,
      projectedAssets: assets,
      liabilities,
      projectedNetWorth: assets - liabilities,
    });
  }

  const last = rows[rows.length - 1];
  return {
    rows,
    finalAge: last.age,
    finalNetWorth: last.projectedNetWorth,
    totalContributions,
    finalAnnualExpenses: last.totalAnnualExpenses,
  };
}
