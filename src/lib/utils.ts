import { Transaction, FinancialSummary, Category, CATEGORY_LABELS } from '@/types/finance';
import { format, subMonths, startOfMonth, endOfMonth } from 'date-fns';

export function calculateSummary(transactions: Transaction[]): FinancialSummary {
  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = totalIncome - totalExpenses;
  const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome) * 100 : 0;

  // Calculate top expense categories
  const expensesByCategory: Record<Category, number> = {} as Record<Category, number>;
  transactions
    .filter(t => t.type === 'expense')
    .forEach(t => {
      expensesByCategory[t.category] = (expensesByCategory[t.category] || 0) + t.amount;
    });

  const topExpenseCategories = Object.entries(expensesByCategory)
    .map(([category, amount]) => ({
      category: category as Category,
      amount,
      percentage: totalExpenses > 0 ? (amount / totalExpenses) * 100 : 0,
    }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);

  // Calculate monthly trend (last 6 months)
  const monthlyTrend = [];
  for (let i = 5; i >= 0; i--) {
    const date = subMonths(new Date(), i);
    const monthStart = startOfMonth(date);
    const monthEnd = endOfMonth(date);
    const monthStr = format(date, 'yyyy-MM');

    const monthTransactions = transactions.filter(t => {
      const tDate = new Date(t.date);
      return tDate >= monthStart && tDate <= monthEnd;
    });

    const income = monthTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const expenses = monthTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    monthlyTrend.push({
      month: format(date, 'MMM yyyy'),
      income,
      expenses,
    });
  }

  return {
    totalIncome,
    totalExpenses,
    balance,
    savingsRate,
    topExpenseCategories,
    monthlyTrend,
  };
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(dateString: string): string {
  return format(new Date(dateString), 'MMM d, yyyy');
}

export function formatCategoryLabel(category: Category): string {
  return CATEGORY_LABELS[category] || category;
}

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

export function getMonthlyAverage(transactions: Transaction[], type: 'income' | 'expense'): number {
  const filtered = transactions.filter(t => t.type === type);
  if (filtered.length === 0) return 0;

  const monthlyTotals: Record<string, number> = {};
  filtered.forEach(t => {
    const month = t.date.substring(0, 7);
    monthlyTotals[month] = (monthlyTotals[month] || 0) + t.amount;
  });

  const months = Object.keys(monthlyTotals);
  if (months.length === 0) return 0;

  const total = Object.values(monthlyTotals).reduce((sum, val) => sum + val, 0);
  return total / months.length;
}

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // Remove the data:mime;base64, prefix
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = error => reject(error);
  });
}
