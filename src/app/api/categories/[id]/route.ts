import { NextRequest, NextResponse } from 'next/server';
import { deleteCustomCategory } from '@/lib/server-storage';

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const categories = await deleteCustomCategory(id);
    return NextResponse.json({ categories });
  } catch (error) {
    console.error('Error deleting category:', error);
    return NextResponse.json({ error: 'Failed to delete category' }, { status: 500 });
  }
}
