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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">AI Analysis</h1>
          <p className="text-gray-500 mt-1">
            Get AI-powered insights into your spending habits
          </p>
        </div>
        <Button onClick={runAnalysis} isLoading={isLoading} disabled={transactions.length < 3}>
          {analysis ? (
            <>
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh Analysis
            </>
          ) : (
            <>
              <Brain className="w-4 h-4 mr-2" />
              Run Analysis
            </>
          )}
        </Button>
      </div>

      {/* Not enough transactions */}
      {transactions.length < 3 && (
        <Card>
          <CardContent className="py-12 text-center">
            <Brain className="w-12 h-12 mx-auto text-gray-300 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Not enough data</h3>
            <p className="text-gray-500 mb-4">
              Add at least 3 transactions to get AI-powered analysis of your spending habits
            </p>
            <Button onClick={() => window.location.href = '/transactions'}>
              Add Transactions
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Analysis Results */}
      {transactions.length >= 3 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <AnalysisCard analysis={analysis} isLoading={isLoading} error={error} />
        </div>
      )}
    </div>
  );
}
