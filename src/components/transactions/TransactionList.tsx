'use client';

import { useState } from 'react';
import { Trash2, Edit2, ArrowUpRight, ArrowDownLeft, Search, Filter, MoreVertical, Building2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Input';
import { Card, CardContent } from '@/components/ui/Card';
import {
  Transaction,
  TransactionType,
  Category,
  CustomCategory,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  getCategoryLabel,
  getCategoryColor,
} from '@/types/finance';
import { formatCurrency, formatDate, cn } from '@/lib/utils';

interface TransactionListProps {
  transactions: Transaction[];
  customCategories?: CustomCategory[];
  onEdit: (transaction: Transaction) => void;
  onDelete: (id: string) => void;
}

export function TransactionList({ transactions, customCategories = [], onEdit, onDelete }: TransactionListProps) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | TransactionType>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | Category>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filteredTransactions = transactions.filter(t => {
    const matchesSearch =
      t.description.toLowerCase().includes(search.toLowerCase()) ||
      (t.recipient && t.recipient.toLowerCase().includes(search.toLowerCase()));
    const matchesType = typeFilter === 'all' || t.type === typeFilter;
    const matchesCategory = categoryFilter === 'all' || t.category === categoryFilter;
    return matchesSearch && matchesType && matchesCategory;
  });

  const allDefaultCategories = [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES];
  const allCategories = [
    ...allDefaultCategories.map(cat => ({ value: cat, label: getCategoryLabel(cat) })),
    ...customCategories.map(cat => ({ value: cat.id, label: cat.name })),
  ];

  return (
    <div className="space-y-3 md:space-y-4">
      {/* Search and Filter */}
      <Card>
        <CardContent className="py-3 md:py-4">
          <div className="flex gap-2 md:gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search description or recipient..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <Button
              variant={showFilters ? 'primary' : 'outline'}
              onClick={() => setShowFilters(!showFilters)}
              size="sm"
              className="flex-shrink-0"
            >
              <Filter className="w-4 h-4 md:mr-2" />
              <span className="hidden md:inline">Filters</span>
            </Button>
          </div>

          {showFilters && (
            <div className="grid grid-cols-2 gap-3 mt-3 pt-3 border-t border-gray-100">
              <Select
                id="type-filter"
                label="Type"
                value={typeFilter}
                onChange={e => setTypeFilter(e.target.value as 'all' | TransactionType)}
                options={[
                  { value: 'all', label: 'All Types' },
                  { value: 'income', label: 'Income' },
                  { value: 'expense', label: 'Expense' },
                ]}
              />
              <Select
                id="category-filter"
                label="Category"
                value={categoryFilter}
                onChange={e => setCategoryFilter(e.target.value as 'all' | Category)}
                options={[
                  { value: 'all', label: 'All Categories' },
                  ...allCategories,
                ]}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Transaction List */}
      <Card>
        <CardContent className="p-0">
          {filteredTransactions.length === 0 ? (
            <div className="text-center py-8 md:py-12">
              <p className="text-sm md:text-base text-gray-500">No transactions found</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {filteredTransactions.map(transaction => {
                const categoryLabel = getCategoryLabel(transaction.category, customCategories);
                const categoryColor = getCategoryColor(transaction.category, customCategories);

                return (
                  <div
                    key={transaction.id}
                    className="p-3 md:p-4 hover:bg-gray-50 transition-colors duration-200"
                  >
                    {/* Mobile Layout */}
                    <div className="md:hidden">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0 flex-1">
                          <div
                            className={cn(
                              'w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0',
                              transaction.type === 'income' ? 'bg-emerald-100' : 'bg-red-100'
                            )}
                          >
                            {transaction.type === 'income' ? (
                              <ArrowDownLeft className="w-4 h-4 text-emerald-600" />
                            ) : (
                              <ArrowUpRight className="w-4 h-4 text-red-600" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="font-medium text-sm text-gray-900 truncate">{transaction.description}</p>
                            {transaction.recipient && (
                              <p className="text-xs text-gray-500 truncate flex items-center gap-1 mt-0.5">
                                <Building2 className="w-3 h-3" />
                                {transaction.recipient}
                              </p>
                            )}
                            <div className="flex items-center gap-2 mt-1 flex-wrap">
                              <span
                                className="text-[10px] px-1.5 py-0.5 rounded-full font-medium"
                                style={{
                                  backgroundColor: `${categoryColor}20`,
                                  color: categoryColor,
                                }}
                              >
                                {categoryLabel}
                              </span>
                              <span className="text-[10px] text-gray-500">
                                {formatDate(transaction.date)}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <p
                            className={cn(
                              'font-semibold text-sm',
                              transaction.type === 'income' ? 'text-emerald-600' : 'text-red-600'
                            )}
                          >
                            {transaction.type === 'income' ? '+' : '-'}
                            {formatCurrency(transaction.amount)}
                          </p>
                          <button
                            onClick={() => setExpandedId(expandedId === transaction.id ? null : transaction.id)}
                            className="p-1 text-gray-400"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      {expandedId === transaction.id && (
                        <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onEdit(transaction)}
                            className="flex-1"
                          >
                            <Edit2 className="w-4 h-4 mr-1" />
                            Edit
                          </Button>
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => {
                              if (confirm('Delete this transaction?')) {
                                onDelete(transaction.id);
                                setExpandedId(null);
                              }
                            }}
                            className="flex-1"
                          >
                            <Trash2 className="w-4 h-4 mr-1" />
                            Delete
                          </Button>
                        </div>
                      )}
                    </div>

                    {/* Desktop Layout */}
                    <div className="hidden md:flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div
                          className={cn(
                            'w-12 h-12 rounded-full flex items-center justify-center',
                            transaction.type === 'income' ? 'bg-emerald-100' : 'bg-red-100'
                          )}
                        >
                          {transaction.type === 'income' ? (
                            <ArrowDownLeft className="w-5 h-5 text-emerald-600" />
                          ) : (
                            <ArrowUpRight className="w-5 h-5 text-red-600" />
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{transaction.description}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <span
                              className="text-xs px-2 py-0.5 rounded-full font-medium"
                              style={{
                                backgroundColor: `${categoryColor}20`,
                                color: categoryColor,
                              }}
                            >
                              {categoryLabel}
                            </span>
                            {transaction.recipient && (
                              <span className="text-xs text-gray-500 flex items-center gap-1">
                                <Building2 className="w-3 h-3" />
                                {transaction.recipient}
                              </span>
                            )}
                            <span className="text-xs text-gray-500">
                              {formatDate(transaction.date)}
                            </span>
                            {transaction.source && transaction.source !== 'manual' && (
                              <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded">
                                {transaction.source === 'receipt' ? 'Receipt' : 'Bank Statement'}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <p
                          className={cn(
                            'font-semibold text-lg',
                            transaction.type === 'income' ? 'text-emerald-600' : 'text-red-600'
                          )}
                        >
                          {transaction.type === 'income' ? '+' : '-'}
                          {formatCurrency(transaction.amount)}
                        </p>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onEdit(transaction)}
                            className="text-gray-400 hover:text-indigo-600"
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              if (confirm('Are you sure you want to delete this transaction?')) {
                                onDelete(transaction.id);
                              }
                            }}
                            className="text-gray-400 hover:text-red-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
