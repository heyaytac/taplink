import { NextRequest, NextResponse } from 'next/server';
import {
  getCustomCategories,
  addCustomCategory as addCategory,
} from '@/lib/server-storage';
import { CustomCategory } from '@/types/finance';

export async function GET() {
  try {
    const categories = await getCustomCategories();
    return NextResponse.json({ categories });
  } catch (error) {
    console.error('Error fetching categories:', error);
    return NextResponse.json({ error: 'Failed to fetch categories' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (body.category) {
      const categories = await addCategory(body.category as CustomCategory);
      return NextResponse.json({ categories });
    }

    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  } catch (error) {
    console.error('Error adding category:', error);
    return NextResponse.json({ error: 'Failed to add category' }, { status: 500 });
  }
}
