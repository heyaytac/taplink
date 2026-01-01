import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { getTransactionsFromFile } from '@/lib/server-storage';
import { Transaction, CATEGORY_LABELS } from '@/types/finance';
import { format, subMonths, startOfMonth, endOfMonth, parseISO } from 'date-fns';

function getGenAI() {
  const apiKey = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured');
  }
  return new GoogleGenerativeAI(apiKey);
}

function prepareFinancialContext(transactions: Transaction[]): string {
  const now = new Date();
  const thisMonth = format(now, 'yyyy-MM');
  const lastMonth = format(subMonths(now, 1), 'yyyy-MM');

  // Calculate totals
  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  // This month's data
  const thisMonthTx = transactions.filter(t => t.date.startsWith(thisMonth));
  const thisMonthIncome = thisMonthTx.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const thisMonthExpenses = thisMonthTx.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);

  // Last month's data
  const lastMonthTx = transactions.filter(t => t.date.startsWith(lastMonth));
  const lastMonthIncome = lastMonthTx.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const lastMonthExpenses = lastMonthTx.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);

  // Category breakdown (all time)
  const categoryTotals: Record<string, { income: number; expense: number }> = {};
  transactions.forEach(t => {
    if (!categoryTotals[t.category]) {
      categoryTotals[t.category] = { income: 0, expense: 0 };
    }
    if (t.type === 'income') {
      categoryTotals[t.category].income += t.amount;
    } else {
      categoryTotals[t.category].expense += t.amount;
    }
  });

  // This month category breakdown
  const thisMonthCategories: Record<string, number> = {};
  thisMonthTx.filter(t => t.type === 'expense').forEach(t => {
    thisMonthCategories[t.category] = (thisMonthCategories[t.category] || 0) + t.amount;
  });

  // Merchant/recipient breakdown
  const merchantTotals: Record<string, number> = {};
  transactions.filter(t => t.recipient).forEach(t => {
    merchantTotals[t.recipient!] = (merchantTotals[t.recipient!] || 0) + t.amount;
  });

  // Monthly averages (last 6 months)
  const monthlyData: Record<string, { income: number; expenses: number }> = {};
  for (let i = 0; i < 6; i++) {
    const month = format(subMonths(now, i), 'yyyy-MM');
    const monthTx = transactions.filter(t => t.date.startsWith(month));
    monthlyData[month] = {
      income: monthTx.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0),
      expenses: monthTx.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0),
    };
  }

  const avgMonthlyIncome = Object.values(monthlyData).reduce((sum, m) => sum + m.income, 0) / 6;
  const avgMonthlyExpenses = Object.values(monthlyData).reduce((sum, m) => sum + m.expenses, 0) / 6;

  return `
FINANCIAL DATA CONTEXT (All amounts in EUR €):
Today's Date: ${format(now, 'yyyy-MM-dd')}

=== OVERALL SUMMARY ===
Total Income (all time): €${totalIncome.toFixed(2)}
Total Expenses (all time): €${totalExpenses.toFixed(2)}
Net Balance: €${(totalIncome - totalExpenses).toFixed(2)}
Total Transactions: ${transactions.length}

=== THIS MONTH (${format(now, 'MMMM yyyy')}) ===
Income: €${thisMonthIncome.toFixed(2)}
Expenses: €${thisMonthExpenses.toFixed(2)}
Net: €${(thisMonthIncome - thisMonthExpenses).toFixed(2)}
Transactions: ${thisMonthTx.length}

This Month Expenses by Category:
${Object.entries(thisMonthCategories)
  .sort(([, a], [, b]) => b - a)
  .map(([cat, amount]) => `- ${CATEGORY_LABELS[cat] || cat}: €${amount.toFixed(2)}`)
  .join('\n') || '- No expenses yet'}

=== LAST MONTH (${format(subMonths(now, 1), 'MMMM yyyy')}) ===
Income: €${lastMonthIncome.toFixed(2)}
Expenses: €${lastMonthExpenses.toFixed(2)}
Net: €${(lastMonthIncome - lastMonthExpenses).toFixed(2)}
Transactions: ${lastMonthTx.length}

=== MONTHLY AVERAGES (Last 6 months) ===
Average Monthly Income: €${avgMonthlyIncome.toFixed(2)}
Average Monthly Expenses: €${avgMonthlyExpenses.toFixed(2)}
Average Monthly Savings: €${(avgMonthlyIncome - avgMonthlyExpenses).toFixed(2)}

=== SPENDING BY CATEGORY (All Time) ===
${Object.entries(categoryTotals)
  .filter(([, data]) => data.expense > 0)
  .sort(([, a], [, b]) => b.expense - a.expense)
  .map(([cat, data]) => `- ${CATEGORY_LABELS[cat] || cat}: €${data.expense.toFixed(2)}`)
  .join('\n') || '- No expenses recorded'}

=== INCOME BY CATEGORY (All Time) ===
${Object.entries(categoryTotals)
  .filter(([, data]) => data.income > 0)
  .sort(([, a], [, b]) => b.income - a.income)
  .map(([cat, data]) => `- ${CATEGORY_LABELS[cat] || cat}: €${data.income.toFixed(2)}`)
  .join('\n') || '- No income recorded'}

=== TOP MERCHANTS/RECIPIENTS ===
${Object.entries(merchantTotals)
  .sort(([, a], [, b]) => b - a)
  .slice(0, 10)
  .map(([merchant, amount]) => `- ${merchant}: €${amount.toFixed(2)}`)
  .join('\n') || '- No recipient data'}

=== RECENT TRANSACTIONS (Last 15) ===
${transactions
  .slice(0, 15)
  .map(t => `- ${t.date}: ${t.type === 'income' ? '+' : '-'}€${t.amount.toFixed(2)} | ${CATEGORY_LABELS[t.category] || t.category} | ${t.description}${t.recipient ? ` | ${t.recipient}` : ''}`)
  .join('\n') || '- No transactions'}

=== MONTHLY BREAKDOWN (Last 6 months) ===
${Object.entries(monthlyData)
  .map(([month, data]) => `- ${month}: Income €${data.income.toFixed(2)}, Expenses €${data.expenses.toFixed(2)}, Net €${(data.income - data.expenses).toFixed(2)}`)
  .join('\n')}
`;
}

export async function POST(request: NextRequest) {
  try {
    const { message, history } = await request.json();

    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    const transactions = await getTransactionsFromFile();
    const financialContext = prepareFinancialContext(transactions);

    const genAI = getGenAI();
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    const systemPrompt = `You are a friendly and helpful personal finance assistant. You have access to the user's complete financial data below. Answer their questions accurately based on this data.

${financialContext}

INSTRUCTIONS:
- Be conversational, friendly, and concise
- Always use € symbol for currency
- When showing amounts, format them nicely (e.g., €1,234.56)
- If asked about affordability, consider their average monthly savings and current balance
- Provide specific numbers from the data when relevant
- If you can't find specific data, say so honestly
- Give actionable insights when appropriate
- For comparisons, calculate percentage changes
- Keep responses focused and not too long unless they ask for details`;

    // Build conversation history for context
    const chatHistory = history?.map((msg: { role: string; content: string }) => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.content }],
    })) || [];

    const chat = model.startChat({
      history: [
        { role: 'user', parts: [{ text: 'Here is my financial data context.' }] },
        { role: 'model', parts: [{ text: systemPrompt }] },
        ...chatHistory,
      ],
    });

    const result = await chat.sendMessage(message);
    const response = result.response.text();

    return NextResponse.json({ response });
  } catch (error) {
    console.error('Chat error:', error);
    return NextResponse.json(
      { error: 'Failed to process chat message' },
      { status: 500 }
    );
  }
}
