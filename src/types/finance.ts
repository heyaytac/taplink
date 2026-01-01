export type TransactionType = 'income' | 'expense';

export type Category =
  | 'salary'
  | 'freelance'
  | 'investments'
  | 'gifts'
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
  | 'other_expense';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: Category;
  description: string;
  date: string; // ISO date string
  createdAt: string;
  source?: 'manual' | 'receipt' | 'bank_statement';
  receiptImage?: string;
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
  date: string;
  confidence: number;
}

export const INCOME_CATEGORIES: Category[] = [
  'salary',
  'freelance',
  'investments',
  'gifts',
  'other_income',
];

export const EXPENSE_CATEGORIES: Category[] = [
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
  'other_expense',
];

export const CATEGORY_LABELS: Record<Category, string> = {
  salary: 'Salary',
  freelance: 'Freelance',
  investments: 'Investments',
  gifts: 'Gifts',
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
  other_expense: 'Other Expenses',
};

export const CATEGORY_COLORS: Record<Category, string> = {
  salary: '#10b981',
  freelance: '#06b6d4',
  investments: '#8b5cf6',
  gifts: '#f59e0b',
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
  other_expense: '#78716c',
};
