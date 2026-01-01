'use client';

import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { useFinance } from '@/context/FinanceContext';
import { TransactionForm } from '@/components/transactions/TransactionForm';
import { TransactionList } from '@/components/transactions/TransactionList';
import { Button } from '@/components/ui/Button';
import { Transaction } from '@/types/finance';

export default function TransactionsPage() {
  const {
    transactions,
    customCategories,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    addCustomCategory,
  } = useFinance();
  const [showForm, setShowForm] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  const handleSubmit = (transaction: Transaction) => {
    if (editingTransaction) {
      updateTransaction(transaction.id, transaction);
      setEditingTransaction(null);
    } else {
      addTransaction(transaction);
    }
    setShowForm(false);
  };

  const handleEdit = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setShowForm(true);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingTransaction(null);
  };

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-gray-900">Transactions</h1>
          <p className="text-sm md:text-base text-gray-500 mt-0.5 md:mt-1">
            Manage your income and expenses
          </p>
        </div>
        {!showForm && (
          <Button onClick={() => setShowForm(true)} size="sm" className="w-full sm:w-auto">
            <Plus className="w-4 h-4 mr-2" />
            Add Transaction
          </Button>
        )}
      </div>

      {/* Form */}
      {showForm && (
        <div className="relative">
          <button
            onClick={handleCancel}
            className="absolute right-3 top-3 md:right-4 md:top-4 p-1.5 md:p-2 hover:bg-gray-100 rounded-lg z-10"
          >
            <X className="w-4 h-4 md:w-5 md:h-5 text-gray-500" />
          </button>
          <TransactionForm
            onSubmit={handleSubmit}
            initialData={editingTransaction || undefined}
            onCancel={handleCancel}
            customCategories={customCategories}
            onAddCustomCategory={addCustomCategory}
          />
        </div>
      )}

      {/* Transaction List */}
      <TransactionList
        transactions={transactions}
        customCategories={customCategories}
        onEdit={handleEdit}
        onDelete={deleteTransaction}
      />
    </div>
  );
}
