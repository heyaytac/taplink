'use client';

import { useRouter } from 'next/navigation';
import { ImageUpload } from '@/components/upload/ImageUpload';
import { useFinance } from '@/context/FinanceContext';
import { ExtractedTransaction, Transaction } from '@/types/finance';
import { generateId } from '@/lib/utils';

export default function UploadPage() {
  const router = useRouter();
  const { addMultipleTransactions } = useFinance();

  const handleExtract = (extractedTransactions: ExtractedTransaction[]) => {
    // Convert extracted transactions to full transactions
    const transactions: Transaction[] = extractedTransactions.map(tx => ({
      id: generateId(),
      type: tx.type,
      amount: tx.amount,
      category: tx.category,
      description: tx.description,
      date: tx.date,
      createdAt: new Date().toISOString(),
      source: 'receipt' as const,
    }));

    addMultipleTransactions(transactions);

    // Navigate to transactions page
    router.push('/transactions');
  };

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl md:text-2xl font-bold text-gray-900">Upload Documents</h1>
        <p className="text-sm md:text-base text-gray-500 mt-0.5 md:mt-1">
          Upload receipts or statements to extract transactions
        </p>
      </div>

      {/* Upload Component */}
      <ImageUpload onExtract={handleExtract} />

      {/* Instructions */}
      <div className="bg-gray-50 rounded-xl p-4 md:p-6 border border-gray-100">
        <h3 className="text-sm md:text-base font-medium text-gray-900 mb-3">Supported Documents</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
          <div>
            <p className="text-sm font-medium text-gray-700 mb-0.5 md:mb-1">Receipts</p>
            <p className="text-xs md:text-sm text-gray-500">
              Store receipts, bills, order confirmations
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700 mb-0.5 md:mb-1">Bank Statements</p>
            <p className="text-xs md:text-sm text-gray-500">
              Monthly statements with transactions
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-700 mb-0.5 md:mb-1">Screenshots</p>
            <p className="text-xs md:text-sm text-gray-500">
              Payment apps, bank apps, digital receipts
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
