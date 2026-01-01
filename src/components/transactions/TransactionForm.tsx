'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import { Plus, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import {
  Transaction,
  TransactionType,
  Category,
  CustomCategory,
  INCOME_CATEGORIES,
  EXPENSE_CATEGORIES,
  CATEGORY_LABELS,
} from '@/types/finance';
import { generateId } from '@/lib/utils';

interface TransactionFormProps {
  onSubmit: (transaction: Transaction) => void;
  initialData?: Partial<Transaction>;
  onCancel?: () => void;
  customCategories?: CustomCategory[];
  onAddCustomCategory?: (category: CustomCategory) => void;
}

export function TransactionForm({
  onSubmit,
  initialData,
  onCancel,
  customCategories = [],
  onAddCustomCategory
}: TransactionFormProps) {
  const [type, setType] = useState<TransactionType>(initialData?.type || 'expense');
  const [amount, setAmount] = useState(initialData?.amount?.toString() || '');
  const [category, setCategory] = useState<Category>(
    initialData?.category || (type === 'income' ? 'salary' : 'food')
  );
  const [description, setDescription] = useState(initialData?.description || '');
  const [recipient, setRecipient] = useState(initialData?.recipient || '');
  const [date, setDate] = useState(initialData?.date || format(new Date(), 'yyyy-MM-dd'));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  const defaultCategories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const typeCustomCategories = customCategories.filter(c => c.type === type);

  const allCategories = [
    ...defaultCategories.map(cat => ({ value: cat, label: CATEGORY_LABELS[cat] || cat })),
    ...typeCustomCategories.map(cat => ({ value: cat.id, label: cat.name })),
  ];

  const handleTypeChange = (newType: TransactionType) => {
    setType(newType);
    setCategory(newType === 'income' ? 'salary' : 'food');
  };

  const handleAddCategory = () => {
    if (!newCategoryName.trim()) return;

    const newCategory: CustomCategory = {
      id: `custom_${generateId()}`,
      name: newCategoryName.trim(),
      type,
      color: type === 'income' ? '#10b981' : '#ef4444',
    };

    onAddCustomCategory?.(newCategory);
    setCategory(newCategory.id);
    setNewCategoryName('');
    setShowAddCategory(false);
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
      recipient: recipient.trim() || undefined,
      date,
      createdAt: initialData?.createdAt || new Date().toISOString(),
      source: initialData?.source || 'manual',
    };

    onSubmit(transaction);

    // Reset form if not editing
    if (!initialData) {
      setAmount('');
      setDescription('');
      setRecipient('');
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
            <div>
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <Select
                    id="category"
                    label="Category"
                    value={category}
                    onChange={e => setCategory(e.target.value as Category)}
                    options={allCategories}
                  />
                </div>
                {onAddCustomCategory && (
                  <button
                    type="button"
                    onClick={() => setShowAddCategory(!showAddCategory)}
                    className="p-2 mb-[2px] text-gray-500 hover:text-indigo-600 hover:bg-gray-100 rounded-lg transition-colors"
                    title="Add custom category"
                  >
                    {showAddCategory ? <X className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                  </button>
                )}
              </div>
              {showAddCategory && (
                <div className="flex gap-2 mt-2">
                  <input
                    type="text"
                    placeholder="New category name..."
                    value={newCategoryName}
                    onChange={e => setNewCategoryName(e.target.value)}
                    className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <Button type="button" size="sm" onClick={handleAddCategory}>
                    Add
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Recipient */}
          <Input
            id="recipient"
            label={type === 'income' ? 'From (Source)' : 'To (Recipient)'}
            type="text"
            placeholder={type === 'income' ? 'e.g., Company Name, Client' : 'e.g., Amazon, Restaurant Name'}
            value={recipient}
            onChange={e => setRecipient(e.target.value)}
          />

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
