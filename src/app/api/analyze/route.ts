import { NextRequest, NextResponse } from 'next/server';
import { analyzeFinances } from '@/lib/gemini';
import { Transaction } from '@/types/finance';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { transactions } = body as { transactions: Transaction[] };

    if (!transactions || !Array.isArray(transactions)) {
      return NextResponse.json(
        { error: 'Missing or invalid transactions array' },
        { status: 400 }
      );
    }

    if (transactions.length < 3) {
      return NextResponse.json(
        { error: 'Need at least 3 transactions for analysis' },
        { status: 400 }
      );
    }

    const analysis = await analyzeFinances(transactions);

    return NextResponse.json({ analysis });
  } catch (error) {
    console.error('Error analyzing finances:', error);
    return NextResponse.json(
      { error: 'Failed to analyze finances' },
      { status: 500 }
    );
  }
}
