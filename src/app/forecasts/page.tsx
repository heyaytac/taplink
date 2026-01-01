'use client';

import { useState } from 'react';
import { TrendingUp, RefreshCw, Calendar, PiggyBank, Loader2, AlertCircle } from 'lucide-react';
import { useFinance } from '@/context/FinanceContext';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/Card';
import { formatCurrency, cn } from '@/lib/utils';

interface Forecast {
  nextMonth: { income: number; expenses: number; savings: number };
  next3Months: { income: number; expenses: number; savings: number };
  next6Months: { income: number; expenses: number; savings: number };
  recommendations: string[];
}

export default function ForecastsPage() {
  const { transactions } = useFinance();
  const [forecast, setForecast] = useState<Forecast | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runForecast = async () => {
    if (transactions.length < 5) {
      setError('You need at least 5 transactions for accurate forecasting');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/forecast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transactions }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to generate forecast');
      }

      const data = await response.json();
      setForecast(data.forecast);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate forecast');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-gray-900">Financial Forecasts</h1>
          <p className="text-sm md:text-base text-gray-500 mt-0.5 md:mt-1">
            AI-powered predictions for your future finances
          </p>
        </div>
        <Button onClick={runForecast} isLoading={isLoading} disabled={transactions.length < 5} size="sm" className="w-full sm:w-auto">
          {forecast ? (
            <>
              <RefreshCw className="w-4 h-4 mr-2" />
              <span className="hidden sm:inline">Refresh</span> Forecast
            </>
          ) : (
            <>
              <TrendingUp className="w-4 h-4 mr-2" />
              <span className="hidden sm:inline">Generate</span> Forecast
            </>
          )}
        </Button>
      </div>

      {/* Not enough transactions */}
      {transactions.length < 5 && (
        <Card>
          <CardContent className="py-8 md:py-12 text-center">
            <TrendingUp className="w-10 h-10 md:w-12 md:h-12 mx-auto text-gray-300 mb-3 md:mb-4" />
            <h3 className="text-base md:text-lg font-medium text-gray-900 mb-2">Not enough data</h3>
            <p className="text-sm md:text-base text-gray-500 mb-4 px-4">
              Add at least 5 transactions to get AI-powered forecasts
            </p>
            <Button onClick={() => window.location.href = '/transactions'} size="sm">
              Add Transactions
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Loading state */}
      {isLoading && (
        <Card>
          <CardContent className="py-8 md:py-12">
            <div className="flex flex-col items-center justify-center gap-3 md:gap-4">
              <div className="relative">
                <TrendingUp className="w-10 h-10 md:w-12 md:h-12 text-indigo-600" />
                <Loader2 className="w-5 h-5 md:w-6 md:h-6 absolute -right-1 -bottom-1 animate-spin text-indigo-500" />
              </div>
              <div className="text-center">
                <p className="text-base md:text-lg font-medium text-gray-900">Generating forecasts...</p>
                <p className="text-xs md:text-sm text-gray-500 mt-1">Analyzing your financial patterns</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Error state */}
      {error && (
        <Card>
          <CardContent className="py-6 md:py-8">
            <div className="flex items-center justify-center gap-2 md:gap-3 text-red-600">
              <AlertCircle className="w-5 h-5 md:w-6 md:h-6" />
              <span className="text-sm md:text-base">{error}</span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Forecast Results */}
      {forecast && !isLoading && (
        <>
          {/* Forecast Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-6">
            <ForecastCard
              title="Next Month"
              icon={Calendar}
              data={forecast.nextMonth}
              color="blue"
            />
            <ForecastCard
              title="Next 3 Months"
              icon={TrendingUp}
              data={forecast.next3Months}
              color="purple"
            />
            <ForecastCard
              title="Next 6 Months"
              icon={PiggyBank}
              data={forecast.next6Months}
              color="green"
            />
          </div>

          {/* Recommendations */}
          {forecast.recommendations && forecast.recommendations.length > 0 && (
            <Card>
              <CardHeader className="pb-3 md:pb-4">
                <CardTitle className="text-base md:text-lg">AI Recommendations</CardTitle>
                <CardDescription className="text-xs md:text-sm">
                  Personalized suggestions based on your forecast
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 md:space-y-3">
                  {forecast.recommendations.map((rec, index) => (
                    <div
                      key={index}
                      className="flex items-start gap-2 md:gap-3 p-3 md:p-4 bg-gray-50 rounded-lg"
                    >
                      <span className="w-5 h-5 md:w-6 md:h-6 flex items-center justify-center bg-indigo-100 text-indigo-600 rounded-full text-xs md:text-sm font-medium flex-shrink-0">
                        {index + 1}
                      </span>
                      <p className="text-xs md:text-sm text-gray-700">{rec}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}

interface ForecastCardProps {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  data: { income: number; expenses: number; savings: number };
  color: 'blue' | 'purple' | 'green';
}

function ForecastCard({ title, icon: Icon, data, color }: ForecastCardProps) {
  const colorStyles = {
    blue: 'bg-blue-50 border-blue-100',
    purple: 'bg-purple-50 border-purple-100',
    green: 'bg-emerald-50 border-emerald-100',
  };

  const iconStyles = {
    blue: 'bg-blue-100 text-blue-600',
    purple: 'bg-purple-100 text-purple-600',
    green: 'bg-emerald-100 text-emerald-600',
  };

  return (
    <Card className={colorStyles[color]}>
      <CardContent className="pt-4 md:pt-6 pb-4 md:pb-6">
        <div className="flex items-center gap-2 md:gap-3 mb-3 md:mb-4">
          <div className={cn('p-1.5 md:p-2 rounded-lg', iconStyles[color])}>
            <Icon className="w-4 h-4 md:w-5 md:h-5" />
          </div>
          <h3 className="text-sm md:text-base font-semibold text-gray-900">{title}</h3>
        </div>

        <div className="space-y-2 md:space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-xs md:text-sm text-gray-600">Income</span>
            <span className="text-xs md:text-sm font-medium text-emerald-600">
              {formatCurrency(data.income)}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs md:text-sm text-gray-600">Expenses</span>
            <span className="text-xs md:text-sm font-medium text-red-600">
              {formatCurrency(data.expenses)}
            </span>
          </div>
          <div className="pt-2 border-t border-gray-200">
            <div className="flex justify-between items-center">
              <span className="text-xs md:text-sm font-medium text-gray-700">Savings</span>
              <span className={cn(
                'font-bold text-sm md:text-lg',
                data.savings >= 0 ? 'text-emerald-600' : 'text-red-600'
              )}>
                {formatCurrency(data.savings)}
              </span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
