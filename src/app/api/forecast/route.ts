import { NextRequest, NextResponse } from 'next/server';
import { getForecast } from '@/lib/gemini';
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

    if (transactions.length < 5) {
      return NextResponse.json(
        { error: 'Need at least 5 transactions for accurate forecasting' },
        { status: 400 }
      );
    }

    const forecast = await getForecast(transactions);

    return NextResponse.json({ forecast });
  } catch (error) {
    console.error('Error generating forecast:', error);
    return NextResponse.json(
      { error: 'Failed to generate forecast' },
      { status: 500 }
    );
  }
}
