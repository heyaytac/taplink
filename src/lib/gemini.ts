import { GoogleGenerativeAI } from '@google/generative-ai';
import { Transaction, ExtractedTransaction, AIAnalysis, Category, DefaultCategory, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '@/types/finance';

const getGenAI = () => {
  const apiKey = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured');
  }
  return new GoogleGenerativeAI(apiKey);
};

export async function extractTransactionsFromImage(
  imageBase64: string,
  mimeType: string
): Promise<ExtractedTransaction[]> {
  const genAI = getGenAI();
  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

  const prompt = `Analyze this image which could be a receipt, bank statement, or financial document.
Extract all transactions you can find and return them as a JSON array.

For each transaction, provide:
- type: "income" or "expense"
- amount: number (positive value)
- category: one of these categories:
  Income: ${INCOME_CATEGORIES.join(', ')}
  Expense: ${EXPENSE_CATEGORIES.join(', ')}
- description: brief description of the transaction
- date: date in YYYY-MM-DD format (use today's date if not visible)
- confidence: 0-1 indicating how confident you are about this extraction

Return ONLY a valid JSON array, no other text. Example:
[{"type":"expense","amount":25.50,"category":"food","description":"Restaurant dinner","date":"2024-01-15","confidence":0.95}]

If no transactions can be extracted, return an empty array: []`;

  const result = await model.generateContent([
    {
      inlineData: {
        mimeType,
        data: imageBase64,
      },
    },
    { text: prompt },
  ]);

  const response = result.response.text();

  // Extract JSON from the response
  const jsonMatch = response.match(/\[[\s\S]*\]/);
  if (!jsonMatch) {
    return [];
  }

  try {
    const transactions = JSON.parse(jsonMatch[0]) as ExtractedTransaction[];
    return transactions.map(t => ({
      ...t,
      amount: Math.abs(t.amount),
      category: validateCategory(t.category, t.type),
      confidence: Math.min(1, Math.max(0, t.confidence || 0.5)),
    }));
  } catch {
    return [];
  }
}

function validateCategory(category: string, type: 'income' | 'expense'): Category {
  const validCategories: readonly DefaultCategory[] = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  if (validCategories.includes(category as DefaultCategory)) {
    return category as Category;
  }
  return type === 'income' ? 'other_income' : 'other_expense';
}

export async function analyzeFinances(transactions: Transaction[]): Promise<AIAnalysis> {
  const genAI = getGenAI();
  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

  const transactionsSummary = prepareTransactionsSummary(transactions);

  const prompt = `You are a personal finance advisor. Analyze the following financial data and provide insights.

FINANCIAL DATA:
${transactionsSummary}

Provide a comprehensive analysis in the following JSON format:
{
  "spendingBehavior": "A 2-3 sentence summary of the user's overall spending behavior and patterns",
  "strengths": ["List of 3-5 financial strengths or good habits"],
  "concerns": ["List of 2-4 areas of concern or improvement opportunities"],
  "tips": ["List of 5-7 actionable, specific tips to improve financial health"],
  "forecast": {
    "nextMonthExpenses": estimated expenses for next month based on trends,
    "nextMonthSavings": estimated savings for next month,
    "yearEndProjection": projected total savings by year end
  },
  "categoryInsights": [
    {"category": "category_name", "insight": "specific insight about this category spending"}
  ]
}

Be specific, actionable, and encouraging. Use actual numbers from the data when possible.
Return ONLY valid JSON, no other text.`;

  const result = await model.generateContent(prompt);
  const response = result.response.text();

  // Extract JSON from the response
  const jsonMatch = response.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('Failed to parse AI response');
  }

  return JSON.parse(jsonMatch[0]) as AIAnalysis;
}

export async function getFinancialTips(transactions: Transaction[]): Promise<string[]> {
  const genAI = getGenAI();
  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

  const transactionsSummary = prepareTransactionsSummary(transactions);

  const prompt = `Based on this financial data, provide 5 specific, actionable tips to improve financial health:

${transactionsSummary}

Return ONLY a JSON array of strings with the tips. Example:
["Tip 1", "Tip 2", "Tip 3", "Tip 4", "Tip 5"]`;

  const result = await model.generateContent(prompt);
  const response = result.response.text();

  const jsonMatch = response.match(/\[[\s\S]*\]/);
  if (!jsonMatch) {
    return ['Track your expenses regularly', 'Set a monthly budget', 'Build an emergency fund'];
  }

  return JSON.parse(jsonMatch[0]) as string[];
}

export async function getForecast(transactions: Transaction[]): Promise<{
  nextMonth: { income: number; expenses: number; savings: number };
  next3Months: { income: number; expenses: number; savings: number };
  next6Months: { income: number; expenses: number; savings: number };
  recommendations: string[];
}> {
  const genAI = getGenAI();
  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

  const transactionsSummary = prepareTransactionsSummary(transactions);

  const prompt = `Analyze this financial data and provide forecasts:

${transactionsSummary}

Provide forecasts in this JSON format:
{
  "nextMonth": {"income": number, "expenses": number, "savings": number},
  "next3Months": {"income": number, "expenses": number, "savings": number},
  "next6Months": {"income": number, "expenses": number, "savings": number},
  "recommendations": ["3-5 recommendations based on the forecast"]
}

Base predictions on visible trends. Return ONLY valid JSON.`;

  const result = await model.generateContent(prompt);
  const response = result.response.text();

  const jsonMatch = response.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('Failed to parse forecast response');
  }

  return JSON.parse(jsonMatch[0]);
}

function prepareTransactionsSummary(transactions: Transaction[]): string {
  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const categoryTotals: Record<string, number> = {};
  transactions.forEach(t => {
    categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
  });

  const monthlyData: Record<string, { income: number; expenses: number }> = {};
  transactions.forEach(t => {
    const month = t.date.substring(0, 7);
    if (!monthlyData[month]) {
      monthlyData[month] = { income: 0, expenses: 0 };
    }
    if (t.type === 'income') {
      monthlyData[month].income += t.amount;
    } else {
      monthlyData[month].expenses += t.amount;
    }
  });

  return `
Total Income: €${totalIncome.toFixed(2)}
Total Expenses: €${totalExpenses.toFixed(2)}
Net Balance: €${(totalIncome - totalExpenses).toFixed(2)}
Number of Transactions: ${transactions.length}

Spending by Category:
${Object.entries(categoryTotals)
  .map(([cat, amount]) => `- ${cat}: €${amount.toFixed(2)}`)
  .join('\n')}

Monthly Breakdown:
${Object.entries(monthlyData)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([month, data]) => `- ${month}: Income €${data.income.toFixed(2)}, Expenses €${data.expenses.toFixed(2)}`)
  .join('\n')}

Recent Transactions (last 20):
${transactions
  .slice(0, 20)
  .map(t => `- ${t.date}: ${t.type === 'income' ? '+' : '-'}€${t.amount.toFixed(2)} (${t.category}) - ${t.description}`)
  .join('\n')}
`;
}
