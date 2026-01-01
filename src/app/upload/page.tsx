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
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Upload Documents</h1>
        <p className="text-gray-500 mt-1">
          Upload receipts, bank statements, or financial documents to automatically extract transactions
        </p>
      </div>

      {/* Upload Component */}
      <ImageUpload onExtract={handleExtract} />

      {/* Instructions */}
      <div className="bg-gray-50 rounded-xl p-6 border border-gray-100">
        <h3 className="font-medium text-gray-900 mb-3">Supported Documents</h3>
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <p className="font-medium text-gray-700 mb-1">Receipts</p>
            <p className="text-sm text-gray-500">
              Store receipts, restaurant bills, online order confirmations
            </p>
          </div>
          <div>
            <p className="font-medium text-gray-700 mb-1">Bank Statements</p>
            <p className="text-sm text-gray-500">
              Monthly statements showing transactions and balances
            </p>
          </div>
          <div>
            <p className="font-medium text-gray-700 mb-1">Screenshots</p>
            <p className="text-sm text-gray-500">
              Screenshots of payment apps, bank apps, or digital receipts
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
