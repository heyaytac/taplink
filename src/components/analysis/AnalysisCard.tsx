'use client';

import {
  Brain,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  Lightbulb,
  Target,
  Loader2
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/Card';
import { AIAnalysis, CATEGORY_LABELS, Category } from '@/types/finance';
import { formatCurrency, cn } from '@/lib/utils';

interface AnalysisCardProps {
  analysis: AIAnalysis | null;
  isLoading: boolean;
  error: string | null;
}

export function AnalysisCard({ analysis, isLoading, error }: AnalysisCardProps) {
  if (isLoading) {
    return (
      <Card className="col-span-full">
        <CardContent className="py-12">
          <div className="flex flex-col items-center justify-center gap-4">
            <div className="relative">
              <Brain className="w-12 h-12 text-indigo-600" />
              <Loader2 className="w-6 h-6 absolute -right-1 -bottom-1 animate-spin text-indigo-500" />
            </div>
            <div className="text-center">
              <p className="text-lg font-medium text-gray-900">Analyzing your finances...</p>
              <p className="text-sm text-gray-500 mt-1">Our AI is reviewing your spending patterns</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="col-span-full">
        <CardContent className="py-8">
          <div className="flex items-center justify-center gap-3 text-red-600">
            <AlertTriangle className="w-6 h-6" />
            <span>{error}</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!analysis) {
    return (
      <Card className="col-span-full">
        <CardContent className="py-12">
          <div className="text-center">
            <Brain className="w-12 h-12 mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500">Add some transactions to get AI-powered insights</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      {/* Spending Behavior */}
      <Card className="col-span-full">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-100 rounded-lg">
              <Brain className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <CardTitle>Spending Behavior Analysis</CardTitle>
              <CardDescription>AI-powered insights into your financial habits</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-gray-700 leading-relaxed">{analysis.spendingBehavior}</p>
        </CardContent>
      </Card>

      {/* Strengths */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-emerald-500" />
            <CardTitle>Financial Strengths</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3">
            {analysis.strengths.map((strength, index) => (
              <li key={index} className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full bg-emerald-500 mt-2" />
                <span className="text-gray-700">{strength}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Concerns */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            <CardTitle>Areas to Improve</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3">
            {analysis.concerns.map((concern, index) => (
              <li key={index} className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full bg-amber-500 mt-2" />
                <span className="text-gray-700">{concern}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Tips */}
      <Card className="col-span-full">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-yellow-500" />
            <CardTitle>Personalized Tips</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4">
            {analysis.tips.map((tip, index) => (
              <div
                key={index}
                className="flex items-start gap-3 p-4 bg-yellow-50 rounded-lg border border-yellow-100"
              >
                <span className="w-6 h-6 flex items-center justify-center bg-yellow-200 text-yellow-700 rounded-full text-sm font-medium">
                  {index + 1}
                </span>
                <span className="text-gray-700">{tip}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Forecast Summary */}
      <Card className="col-span-full">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-purple-500" />
            <CardTitle>Quick Forecast</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-500 mb-1">Next Month Expenses</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(analysis.forecast.nextMonthExpenses)}
              </p>
            </div>
            <div className="p-4 bg-emerald-50 rounded-lg">
              <p className="text-sm text-gray-500 mb-1">Next Month Savings</p>
              <p className="text-2xl font-bold text-emerald-600">
                {formatCurrency(analysis.forecast.nextMonthSavings)}
              </p>
            </div>
            <div className="p-4 bg-indigo-50 rounded-lg">
              <p className="text-sm text-gray-500 mb-1">Year-End Projection</p>
              <p className="text-2xl font-bold text-indigo-600">
                {formatCurrency(analysis.forecast.yearEndProjection)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Category Insights */}
      {analysis.categoryInsights && analysis.categoryInsights.length > 0 && (
        <Card className="col-span-full">
          <CardHeader>
            <CardTitle>Category Insights</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4">
              {analysis.categoryInsights.map((insight, index) => (
                <div key={index} className="p-4 border border-gray-100 rounded-lg">
                  <p className="font-medium text-gray-900 mb-1">
                    {CATEGORY_LABELS[insight.category as Category] || insight.category}
                  </p>
                  <p className="text-sm text-gray-600">{insight.insight}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </>
  );
}
