'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Transaction, FinancialSummary, CustomCategory } from '@/types/finance';
import { calculateSummary } from '@/lib/utils';

interface FinanceContextType {
  transactions: Transaction[];
  summary: FinancialSummary;
  customCategories: CustomCategory[];
  isLoading: boolean;
  addTransaction: (transaction: Transaction) => Promise<void>;
  updateTransaction: (id: string, updates: Partial<Transaction>) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  addMultipleTransactions: (transactions: Transaction[]) => Promise<void>;
  addCustomCategory: (category: CustomCategory) => Promise<void>;
  deleteCustomCategory: (id: string) => Promise<void>;
  refreshData: () => Promise<void>;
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
  const [customCategories, setCustomCategories] = useState<CustomCategory[]>([]);
  const [summary, setSummary] = useState<FinancialSummary>(defaultSummary);
  const [isLoading, setIsLoading] = useState(true);

  const refreshData = useCallback(async () => {
    try {
      const [txResponse, catResponse] = await Promise.all([
        fetch('/api/transactions'),
        fetch('/api/categories'),
      ]);

      if (txResponse.ok) {
        const data = await txResponse.json();
        const txs = data.transactions || [];
        setTransactions(txs);
        setSummary(calculateSummary(txs));
      }

      if (catResponse.ok) {
        const data = await catResponse.json();
        setCustomCategories(data.categories || []);
      }
    } catch (error) {
      console.error('Failed to fetch data:', error);
    }
  }, []);

  useEffect(() => {
    refreshData().finally(() => setIsLoading(false));
  }, [refreshData]);

  const addTransaction = useCallback(async (transaction: Transaction) => {
    try {
      const response = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transaction }),
      });

      if (response.ok) {
        const data = await response.json();
        setTransactions(data.transactions);
        setSummary(calculateSummary(data.transactions));
      }
    } catch (error) {
      console.error('Failed to add transaction:', error);
    }
  }, []);

  const updateTransaction = useCallback(async (id: string, updates: Partial<Transaction>) => {
    try {
      const response = await fetch(`/api/transactions/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ updates }),
      });

      if (response.ok) {
        const data = await response.json();
        setTransactions(data.transactions);
        setSummary(calculateSummary(data.transactions));
      }
    } catch (error) {
      console.error('Failed to update transaction:', error);
    }
  }, []);

  const deleteTransaction = useCallback(async (id: string) => {
    try {
      const response = await fetch(`/api/transactions/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        const data = await response.json();
        setTransactions(data.transactions);
        setSummary(calculateSummary(data.transactions));
      }
    } catch (error) {
      console.error('Failed to delete transaction:', error);
    }
  }, []);

  const addMultipleTransactions = useCallback(async (newTransactions: Transaction[]) => {
    try {
      const response = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transactions: newTransactions }),
      });

      if (response.ok) {
        const data = await response.json();
        setTransactions(data.transactions);
        setSummary(calculateSummary(data.transactions));
      }
    } catch (error) {
      console.error('Failed to add transactions:', error);
    }
  }, []);

  const addCustomCategory = useCallback(async (category: CustomCategory) => {
    try {
      const response = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category }),
      });

      if (response.ok) {
        const data = await response.json();
        setCustomCategories(data.categories);
      }
    } catch (error) {
      console.error('Failed to add category:', error);
    }
  }, []);

  const deleteCustomCategory = useCallback(async (id: string) => {
    try {
      const response = await fetch(`/api/categories/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        const data = await response.json();
        setCustomCategories(data.categories);
      }
    } catch (error) {
      console.error('Failed to delete category:', error);
    }
  }, []);

  return (
    <FinanceContext.Provider
      value={{
        transactions,
        summary,
        customCategories,
        isLoading,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        addMultipleTransactions,
        addCustomCategory,
        deleteCustomCategory,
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
