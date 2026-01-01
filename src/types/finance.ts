export type TransactionType = 'income' | 'expense';

// Default categories
export type DefaultCategory =
  | 'salary'
  | 'freelance'
  | 'investments'
  | 'gifts'
  | 'refund'
  | 'other_income'
  | 'food'
  | 'groceries'
  | 'transportation'
  | 'utilities'
  | 'rent'
  | 'entertainment'
  | 'shopping'
  | 'healthcare'
  | 'education'
  | 'subscriptions'
  | 'travel'
  | 'credit_card'
  | 'installments'
  | 'insurance'
  | 'taxes'
  | 'other_expense';

// Category can be a default or custom string
export type Category = DefaultCategory | string;

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: Category;
  description: string;
  recipient?: string; // Who paid you (income) or who you paid (expense)
  date: string; // ISO date string
  createdAt: string;
  source?: 'manual' | 'receipt' | 'bank_statement';
  receiptImage?: string;
}

export interface CustomCategory {
  id: string;
  name: string;
  type: TransactionType;
  color: string;
}

export interface FinancialSummary {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  savingsRate: number;
  topExpenseCategories: { category: Category; amount: number; percentage: number }[];
  monthlyTrend: { month: string; income: number; expenses: number }[];
}

export interface AIAnalysis {
  spendingBehavior: string;
  strengths: string[];
  concerns: string[];
  tips: string[];
  forecast: {
    nextMonthExpenses: number;
    nextMonthSavings: number;
    yearEndProjection: number;
  };
  categoryInsights: { category: Category; insight: string }[];
}

export interface ExtractedTransaction {
  type: TransactionType;
  amount: number;
  category: Category;
  description: string;
  recipient?: string;
  date: string;
  confidence: number;
}

export const INCOME_CATEGORIES: DefaultCategory[] = [
  'salary',
  'freelance',
  'investments',
  'gifts',
  'refund',
  'other_income',
];

export const EXPENSE_CATEGORIES: DefaultCategory[] = [
  'food',
  'groceries',
  'transportation',
  'utilities',
  'rent',
  'entertainment',
  'shopping',
  'healthcare',
  'education',
  'subscriptions',
  'travel',
  'credit_card',
  'installments',
  'insurance',
  'taxes',
  'other_expense',
];

export const CATEGORY_LABELS: Record<string, string> = {
  salary: 'Salary',
  freelance: 'Freelance',
  investments: 'Investments',
  gifts: 'Gifts',
  refund: 'Refund',
  other_income: 'Other Income',
  food: 'Food & Dining',
  groceries: 'Groceries',
  transportation: 'Transportation',
  utilities: 'Utilities',
  rent: 'Rent/Mortgage',
  entertainment: 'Entertainment',
  shopping: 'Shopping',
  healthcare: 'Healthcare',
  education: 'Education',
  subscriptions: 'Subscriptions',
  travel: 'Travel',
  credit_card: 'Credit Card Payment',
  installments: 'Ratenzahlung',
  insurance: 'Insurance',
  taxes: 'Taxes',
  other_expense: 'Other Expenses',
};

export const CATEGORY_COLORS: Record<string, string> = {
  salary: '#10b981',
  freelance: '#06b6d4',
  investments: '#8b5cf6',
  gifts: '#f59e0b',
  refund: '#22c55e',
  other_income: '#6b7280',
  food: '#ef4444',
  groceries: '#f97316',
  transportation: '#eab308',
  utilities: '#84cc16',
  rent: '#14b8a6',
  entertainment: '#3b82f6',
  shopping: '#a855f7',
  healthcare: '#ec4899',
  education: '#6366f1',
  subscriptions: '#f43f5e',
  travel: '#0ea5e9',
  credit_card: '#dc2626',
  installments: '#7c3aed',
  insurance: '#0891b2',
  taxes: '#64748b',
  other_expense: '#78716c',
};

// Helper to get category label (handles custom categories)
export function getCategoryLabel(category: Category, customCategories?: CustomCategory[]): string {
  if (CATEGORY_LABELS[category]) {
    return CATEGORY_LABELS[category];
  }
  const custom = customCategories?.find(c => c.id === category);
  return custom?.name || category;
}

// Helper to get category color (handles custom categories)
export function getCategoryColor(category: Category, customCategories?: CustomCategory[]): string {
  if (CATEGORY_COLORS[category]) {
    return CATEGORY_COLORS[category];
  }
  const custom = customCategories?.find(c => c.id === category);
  return custom?.color || '#6b7280';
}
