'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import { Button } from '@/components/ui/Button';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import {
  Transaction,
  TransactionType,
  Category,
  INCOME_CATEGORIES,
  EXPENSE_CATEGORIES,
  CATEGORY_LABELS,
} from '@/types/finance';
import { generateId } from '@/lib/utils';

interface TransactionFormProps {
  onSubmit: (transaction: Transaction) => void;
  initialData?: Partial<Transaction>;
  onCancel?: () => void;
}

export function TransactionForm({ onSubmit, initialData, onCancel }: TransactionFormProps) {
  const [type, setType] = useState<TransactionType>(initialData?.type || 'expense');
  const [amount, setAmount] = useState(initialData?.amount?.toString() || '');
  const [category, setCategory] = useState<Category>(
    initialData?.category || (type === 'income' ? 'salary' : 'food')
  );
  const [description, setDescription] = useState(initialData?.description || '');
  const [date, setDate] = useState(initialData?.date || format(new Date(), 'yyyy-MM-dd'));
  const [errors, setErrors] = useState<Record<string, string>>({});

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleTypeChange = (newType: TransactionType) => {
    setType(newType);
    // Reset category when type changes
    setCategory(newType === 'income' ? 'salary' : 'food');
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!amount || parseFloat(amount) <= 0) {
      newErrors.amount = 'Please enter a valid amount';
    }

    if (!description.trim()) {
      newErrors.description = 'Please enter a description';
    }

    if (!date) {
      newErrors.date = 'Please select a date';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    const transaction: Transaction = {
      id: initialData?.id || generateId(),
      type,
      amount: parseFloat(amount),
      category,
      description: description.trim(),
      date,
      createdAt: initialData?.createdAt || new Date().toISOString(),
      source: initialData?.source || 'manual',
    };

    onSubmit(transaction);

    // Reset form if not editing
    if (!initialData) {
      setAmount('');
      setDescription('');
      setDate(format(new Date(), 'yyyy-MM-dd'));
    }
  };

  return (
    <Card>
      <CardHeader className="pb-3 md:pb-4">
        <CardTitle className="text-base md:text-lg">{initialData ? 'Edit Transaction' : 'Add Transaction'}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-3 md:space-y-4">
          {/* Type Toggle */}
          <div className="flex gap-1 p-1 bg-gray-100 rounded-lg">
            <button
              type="button"
              onClick={() => handleTypeChange('expense')}
              className={`flex-1 py-2 px-3 md:px-4 rounded-md text-xs md:text-sm font-medium transition-all duration-200 ${
                type === 'expense'
                  ? 'bg-white text-red-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Expense
            </button>
            <button
              type="button"
              onClick={() => handleTypeChange('income')}
              className={`flex-1 py-2 px-3 md:px-4 rounded-md text-xs md:text-sm font-medium transition-all duration-200 ${
                type === 'income'
                  ? 'bg-white text-emerald-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Income
            </button>
          </div>

          {/* Amount and Category in row on tablet+ */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
            <Input
              id="amount"
              label="Amount"
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              error={errors.amount}
            />
            <Select
              id="category"
              label="Category"
              value={category}
              onChange={e => setCategory(e.target.value as Category)}
              options={categories.map(cat => ({
                value: cat,
                label: CATEGORY_LABELS[cat],
              }))}
            />
          </div>

          {/* Description */}
          <Textarea
            id="description"
            label="Description"
            placeholder="Enter a description..."
            rows={2}
            value={description}
            onChange={e => setDescription(e.target.value)}
            error={errors.description}
          />

          {/* Date */}
          <Input
            id="date"
            label="Date"
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
            error={errors.date}
          />

          {/* Actions */}
          <div className="flex gap-2 md:gap-3 pt-2">
            {onCancel && (
              <Button type="button" variant="outline" onClick={onCancel} className="flex-1" size="sm">
                Cancel
              </Button>
            )}
            <Button type="submit" className="flex-1" size="sm">
              {initialData ? 'Update' : 'Add'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
