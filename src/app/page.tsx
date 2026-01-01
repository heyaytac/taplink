'use client';

import { useState } from 'react';
import { DollarSign, TrendingUp, TrendingDown, PiggyBank, Sparkles, Loader2 } from 'lucide-react';
import { useFinance } from '@/context/FinanceContext';
import { StatCard } from '@/components/dashboard/StatCard';
import { MonthlyTrendChart, CategoryPieChart, SavingsBarChart } from '@/components/dashboard/Charts';
import { RecentTransactions } from '@/components/dashboard/RecentTransactions';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { formatCurrency } from '@/lib/utils';

export default function Dashboard() {
  const { transactions, summary, isLoading } = useFinance();
  const [tips, setTips] = useState<string[]>([]);
  const [loadingTips, setLoadingTips] = useState(false);

  const fetchTips = async () => {
    if (transactions.length < 3) return;

    setLoadingTips(true);
    try {
      const response = await fetch('/api/tips', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transactions }),
      });

      if (response.ok) {
        const data = await response.json();
        setTips(data.tips || []);
      }
    } catch (error) {
      console.error('Failed to fetch tips:', error);
    } finally {
      setLoadingTips(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm md:text-base text-gray-500 mt-0.5 md:mt-1">Track your finances and get insights</p>
        </div>
        {transactions.length >= 3 && (
          <Button onClick={fetchTips} isLoading={loadingTips} size="sm" className="w-full sm:w-auto">
            <Sparkles className="w-4 h-4 mr-2" />
            Get AI Tips
          </Button>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <StatCard
          title="Total Income"
          value={formatCurrency(summary.totalIncome)}
          icon={TrendingUp}
          color="green"
        />
        <StatCard
          title="Total Expenses"
          value={formatCurrency(summary.totalExpenses)}
          icon={TrendingDown}
          color="red"
        />
        <StatCard
          title="Balance"
          value={formatCurrency(summary.balance)}
          icon={DollarSign}
          color="blue"
        />
        <StatCard
          title="Savings Rate"
          value={`${summary.savingsRate.toFixed(1)}%`}
          icon={PiggyBank}
          color="purple"
        />
      </div>

      {/* AI Tips (if available) */}
      {tips.length > 0 && (
        <Card className="bg-gradient-to-r from-indigo-50 to-purple-50 border-indigo-100">
          <div className="p-4 md:p-6">
            <div className="flex items-center gap-2 mb-3 md:mb-4">
              <Sparkles className="w-4 h-4 md:w-5 md:h-5 text-indigo-600" />
              <h3 className="text-base md:text-lg font-semibold text-gray-900">AI-Powered Tips</h3>
            </div>
            <div className="space-y-2 md:space-y-0 md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-3">
              {tips.slice(0, 3).map((tip, index) => (
                <div
                  key={index}
                  className="p-3 bg-white rounded-lg border border-indigo-100 shadow-sm"
                >
                  <p className="text-xs md:text-sm text-gray-700">{tip}</p>
                </div>
              ))}
            </div>
          </div>
        </Card>
      )}

      {/* Charts */}
      {transactions.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
          <MonthlyTrendChart data={summary.monthlyTrend} />
          <CategoryPieChart data={summary.topExpenseCategories} />
        </div>
      ) : (
        <Card>
          <CardContent className="py-8 md:py-12 text-center">
            <DollarSign className="w-10 h-10 md:w-12 md:h-12 mx-auto text-gray-300 mb-3 md:mb-4" />
            <h3 className="text-base md:text-lg font-medium text-gray-900 mb-2">No transactions yet</h3>
            <p className="text-sm md:text-base text-gray-500 mb-4">
              Add your first transaction to start tracking your finances
            </p>
            <Button onClick={() => window.location.href = '/transactions'} size="sm">
              Add Transaction
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Savings Chart and Recent Transactions */}
      {transactions.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
          <SavingsBarChart data={summary.monthlyTrend} />
          <RecentTransactions transactions={transactions} />
        </div>
      )}
    </div>
  );
}
