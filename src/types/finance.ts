export type PageId =
  | 'home'
  | 'goals'
  | 'budget'
  | 'emergency'
  | 'investments'
  | 'insurance'
  | 'future'
  | 'reflections'
  | 'references';

export type GoalHorizon = 'short' | 'medium' | 'long';
export type GoalPriority = 'High' | 'Medium' | 'Low';

export interface FinancialGoal {
  id: string;
  name: string;
  horizon: GoalHorizon;
  motivation: string;
  targetAmount: number;
  currentSaved: number;
  targetDate: string; // YYYY-MM-DD
  priority: GoalPriority;
  suggestedApproach: string;
  expectedAnnualReturnPct: number; // 0 for pure saving, >0 for investment projection
}

export type ExpenseType = 'fixed' | 'variable';

export interface BudgetItem {
  id: string;
  category: string;
  type: ExpenseType;
  planned: number;
  actual: number;
  isEssential: boolean;
  note: string;
}

export interface BudgetState {
  monthlyIncome: number;
  monthlySavings: number;
  monthlyInvestments: number;
  expenses: BudgetItem[];
}

export interface EmergencyFundState {
  essentialMonthlyExpenses: number;
  targetMonths: number;
  existingSavings: number;
  monthlyContribution: number;
  actionPlanNote: string;
  useBudgetEssentials: boolean;
}

export interface AllocationItem {
  id: string;
  instrument: string;
  assetClass: 'Cash & Liquid' | 'Debt & Fixed Income' | 'Equity' | 'Gold';
  percentage: number;
  timeHorizon: string;
  reasoning: string;
}

export interface SipState {
  initialInvestment: number;
  monthlyContribution: number;
  annualReturnPct: number;
  years: number;
  inflationPct: number;
}

export interface FuturePlanState {
  currentAge: number;
  graduationAge?: number;
  targetAge: number;
  grossAnnualSalary: number;
  estimatedTakeHomeRatioPct: number;
  salaryGrowthPct: number;
  monthlyEssentialExpenses: number;
  monthlyLifestyleExpenses: number;
  expenseInflationPct: number;
  savingsAndInvestmentRatePct: number;
  expectedPortfolioReturnPct: number;
  existingAssets: number;
  existingLiabilities: number;
}

export interface InflationState {
  currentCost: number;
  inflationRatePct: number;
  years: number;
}

export interface InsuranceChecklistItem {
  id: string;
  stage: 'Current Student Life' | 'First Employment' | 'Independent Living' | 'Future Family Responsibilities';
  item: string;
  category: 'Health' | 'Term Life' | 'Accident & Disability' | 'Policy Hygiene';
  checked: boolean;
  note: string;
}

export interface ReflectionActionItem {
  id: string;
  habit: string;
  timeframe: string;
  adopted: boolean;
}

export interface ReflectionState {
  visionStatement: string;
  reflectionText: string;
  actions: ReflectionActionItem[];
}

export interface AppState {
  dataModeLabel: 'illustrative' | 'personal';
  budget: BudgetState;
  goals: FinancialGoal[];
  emergency: EmergencyFundState;
  allocation: AllocationItem[];
  sip: SipState;
  future: FuturePlanState;
  inflation: InflationState;
  insuranceChecklist: InsuranceChecklistItem[];
  reflections: ReflectionState;
  lastSavedAt: string | null;
}

export interface ReferenceItem {
  id: string;
  organization: string;
  title: string;
  url: string;
  accessDate: string;
  supports: string;
  verified: boolean;
}

export interface FamilySupportedItem {
  id: string;
  category: string;
  monthlyEquivalent: number | null;
  annualAmount: number | null;
  status: string;
}

export interface SavingsStrategyItem {
  id: string;
  label: string;
  expenses: number;
  savings: number;
  buffer: number;
  savingsRatePct: number;
  annualSavings: number;
  monthsTo25k: number;
  note: string;
}

export interface TotalStudentCostItem {
  id: string;
  category: string;
  reportedRange: string;
  midpointMonthly: number;
  basis: string;
}

export interface SalaryScenario {
  id: string;
  label: string;
  annualCompensation: number;
  note: string;
}

export interface ProductComparison {
  name: string;
  category: string;
  risk: 'Very Low' | 'Low' | 'Low–Moderate' | 'Moderate' | 'High' | 'Very High';
  liquidity: string;
  horizon: string;
  returnCharacteristics: string;
  advantages: string;
  limitations: string;
}
