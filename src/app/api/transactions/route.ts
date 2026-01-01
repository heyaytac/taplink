import { NextRequest, NextResponse } from 'next/server';
import {
  getTransactionsFromFile,
  addTransactionToFile,
  addMultipleTransactionsToFile,
  saveTransactionsToFile,
} from '@/lib/server-storage';
import { Transaction } from '@/types/finance';

export async function GET() {
  try {
    const transactions = await getTransactionsFromFile();
    return NextResponse.json({ transactions });
  } catch (error) {
    console.error('Error fetching transactions:', error);
    return NextResponse.json({ error: 'Failed to fetch transactions' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Check if it's a single transaction or multiple
    if (Array.isArray(body.transactions)) {
      const transactions = await addMultipleTransactionsToFile(body.transactions as Transaction[]);
      return NextResponse.json({ transactions });
    } else if (body.transaction) {
      const transactions = await addTransactionToFile(body.transaction as Transaction);
      return NextResponse.json({ transactions });
    }

    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  } catch (error) {
    console.error('Error adding transaction:', error);
    return NextResponse.json({ error: 'Failed to add transaction' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();

    if (body.transactions && Array.isArray(body.transactions)) {
      await saveTransactionsToFile(body.transactions);
      return NextResponse.json({ transactions: body.transactions });
    }

    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  } catch (error) {
    console.error('Error updating transactions:', error);
    return NextResponse.json({ error: 'Failed to update transactions' }, { status: 500 });
  }
}
