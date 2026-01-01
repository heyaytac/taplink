import { NextRequest, NextResponse } from 'next/server';
import {
  updateTransactionInFile,
  deleteTransactionFromFile,
} from '@/lib/server-storage';
import { Transaction } from '@/types/finance';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const updates = body.updates as Partial<Transaction>;

    const transactions = await updateTransactionInFile(id, updates);
    return NextResponse.json({ transactions });
  } catch (error) {
    console.error('Error updating transaction:', error);
    return NextResponse.json({ error: 'Failed to update transaction' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const transactions = await deleteTransactionFromFile(id);
    return NextResponse.json({ transactions });
  } catch (error) {
    console.error('Error deleting transaction:', error);
    return NextResponse.json({ error: 'Failed to delete transaction' }, { status: 500 });
  }
}
