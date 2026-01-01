import { Transaction } from '@/types/finance';

const STORAGE_KEY = 'finance_manager_transactions';

export function getTransactions(): Transaction[] {
  if (typeof window === 'undefined') return [];

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    return JSON.parse(stored);
  } catch {
    return [];
  }
}

export function saveTransactions(transactions: Transaction[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

export function addTransaction(transaction: Transaction): Transaction[] {
  const transactions = getTransactions();
  transactions.unshift(transaction);
  saveTransactions(transactions);
  return transactions;
}

export function updateTransaction(id: string, updates: Partial<Transaction>): Transaction[] {
  const transactions = getTransactions();
  const index = transactions.findIndex(t => t.id === id);
  if (index !== -1) {
    transactions[index] = { ...transactions[index], ...updates };
    saveTransactions(transactions);
  }
  return transactions;
}

export function deleteTransaction(id: string): Transaction[] {
  const transactions = getTransactions().filter(t => t.id !== id);
  saveTransactions(transactions);
  return transactions;
}

export function getTransactionsByDateRange(startDate: string, endDate: string): Transaction[] {
  const transactions = getTransactions();
  return transactions.filter(t => t.date >= startDate && t.date <= endDate);
}

export function getTransactionsByMonth(year: number, month: number): Transaction[] {
  const transactions = getTransactions();
  return transactions.filter(t => {
    const date = new Date(t.date);
    return date.getFullYear() === year && date.getMonth() === month;
  });
}

export function getTransactionsByCategory(category: string): Transaction[] {
  const transactions = getTransactions();
  return transactions.filter(t => t.category === category);
}
