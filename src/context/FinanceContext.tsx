'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Transaction, FinancialSummary } from '@/types/finance';
import { getTransactions, saveTransactions, addTransaction as addTx, deleteTransaction as deleteTx } from '@/lib/storage';
import { calculateSummary } from '@/lib/utils';

interface FinanceContextType {
  transactions: Transaction[];
  summary: FinancialSummary;
  isLoading: boolean;
  addTransaction: (transaction: Transaction) => void;
  updateTransaction: (id: string, updates: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;
  addMultipleTransactions: (transactions: Transaction[]) => void;
  refreshData: () => void;
}

const defaultSummary: FinancialSummary = {
  totalIncome: 0,
  totalExpenses: 0,
  balance: 0,
  savingsRate: 0,
  topExpenseCategories: [],
  monthlyTrend: [],
};

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

export function FinanceProvider({ children }: { children: React.ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [summary, setSummary] = useState<FinancialSummary>(defaultSummary);
  const [isLoading, setIsLoading] = useState(true);

  const refreshData = useCallback(() => {
    const txs = getTransactions();
    setTransactions(txs);
    setSummary(calculateSummary(txs));
  }, []);

  useEffect(() => {
    refreshData();
    setIsLoading(false);
  }, [refreshData]);

  const addTransaction = useCallback((transaction: Transaction) => {
    const updated = addTx(transaction);
    setTransactions(updated);
    setSummary(calculateSummary(updated));
  }, []);

  const updateTransaction = useCallback((id: string, updates: Partial<Transaction>) => {
    const txs = getTransactions();
    const index = txs.findIndex(t => t.id === id);
    if (index !== -1) {
      txs[index] = { ...txs[index], ...updates };
      saveTransactions(txs);
      setTransactions(txs);
      setSummary(calculateSummary(txs));
    }
  }, []);

  const deleteTransaction = useCallback((id: string) => {
    const updated = deleteTx(id);
    setTransactions(updated);
    setSummary(calculateSummary(updated));
  }, []);

  const addMultipleTransactions = useCallback((newTransactions: Transaction[]) => {
    const current = getTransactions();
    const updated = [...newTransactions, ...current];
    saveTransactions(updated);
    setTransactions(updated);
    setSummary(calculateSummary(updated));
  }, []);

  return (
    <FinanceContext.Provider
      value={{
        transactions,
        summary,
        isLoading,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        addMultipleTransactions,
        refreshData,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
}

export function useFinance() {
  const context = useContext(FinanceContext);
  if (context === undefined) {
    throw new Error('useFinance must be used within a FinanceProvider');
  }
  return context;
}
