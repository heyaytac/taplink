import { NextRequest, NextResponse } from 'next/server';
import { getFinancialTips } from '@/lib/gemini';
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

    const tips = await getFinancialTips(transactions);

    return NextResponse.json({ tips });
  } catch (error) {
    console.error('Error getting tips:', error);
    return NextResponse.json(
      { error: 'Failed to get financial tips' },
      { status: 500 }
    );
  }
}
