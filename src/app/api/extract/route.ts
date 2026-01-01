import { NextRequest, NextResponse } from 'next/server';
import { extractTransactionsFromImage } from '@/lib/gemini';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { imageBase64, mimeType } = body;

    if (!imageBase64 || !mimeType) {
      return NextResponse.json(
        { error: 'Missing imageBase64 or mimeType' },
        { status: 400 }
      );
    }

    const transactions = await extractTransactionsFromImage(imageBase64, mimeType);

    return NextResponse.json({ transactions });
  } catch (error) {
    console.error('Error extracting transactions:', error);
    return NextResponse.json(
      { error: 'Failed to extract transactions from image' },
      { status: 500 }
    );
  }
}
