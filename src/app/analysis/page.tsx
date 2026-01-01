'use client';

import { useState } from 'react';
import { Brain, RefreshCw } from 'lucide-react';
import { useFinance } from '@/context/FinanceContext';
import { AnalysisCard } from '@/components/analysis/AnalysisCard';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { AIAnalysis } from '@/types/finance';

export default function AnalysisPage() {
  const { transactions } = useFinance();
  const [analysis, setAnalysis] = useState<AIAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runAnalysis = async () => {
    if (transactions.length < 3) {
      setError('You need at least 3 transactions for AI analysis');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transactions }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to analyze finances');
      }

      const data = await response.json();
      setAnalysis(data.analysis);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze finances');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-gray-900">AI Analysis</h1>
          <p className="text-sm md:text-base text-gray-500 mt-0.5 md:mt-1">
            Get AI-powered insights into your spending habits
          </p>
        </div>
        <Button onClick={runAnalysis} isLoading={isLoading} disabled={transactions.length < 3} size="sm" className="w-full sm:w-auto">
          {analysis ? (
            <>
              <RefreshCw className="w-4 h-4 mr-2" />
              <span className="hidden sm:inline">Refresh</span> Analysis
            </>
          ) : (
            <>
              <Brain className="w-4 h-4 mr-2" />
              <span className="hidden sm:inline">Run</span> Analysis
            </>
          )}
        </Button>
      </div>

      {/* Not enough transactions */}
      {transactions.length < 3 && (
        <Card>
          <CardContent className="py-8 md:py-12 text-center">
            <Brain className="w-10 h-10 md:w-12 md:h-12 mx-auto text-gray-300 mb-3 md:mb-4" />
            <h3 className="text-base md:text-lg font-medium text-gray-900 mb-2">Not enough data</h3>
            <p className="text-sm md:text-base text-gray-500 mb-4 px-4">
              Add at least 3 transactions to get AI-powered analysis
            </p>
            <Button onClick={() => window.location.href = '/transactions'} size="sm">
              Add Transactions
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Analysis Results */}
      {transactions.length >= 3 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
          <AnalysisCard analysis={analysis} isLoading={isLoading} error={error} />
        </div>
      )}
    </div>
  );
}
