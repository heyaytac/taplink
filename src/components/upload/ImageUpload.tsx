'use client';

import { useState, useCallback } from 'react';
import { Upload, X, FileImage, Check, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/Card';
import { ExtractedTransaction, CATEGORY_LABELS } from '@/types/finance';
import { formatCurrency, cn, fileToBase64 } from '@/lib/utils';

interface ImageUploadProps {
  onExtract: (transactions: ExtractedTransaction[]) => void;
}

export function ImageUpload({ onExtract }: ImageUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [extractedTransactions, setExtractedTransactions] = useState<ExtractedTransaction[]>([]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.type.startsWith('image/')) {
      processFile(droppedFile);
    } else {
      setError('Please upload an image file (PNG, JPG, etc.)');
    }
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      processFile(selectedFile);
    }
  };

  const processFile = (file: File) => {
    setFile(file);
    setError(null);
    setExtractedTransactions([]);

    const reader = new FileReader();
    reader.onload = e => {
      setPreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const extractTransactions = async () => {
    if (!file) return;

    setIsProcessing(true);
    setError(null);

    try {
      const base64 = await fileToBase64(file);

      const response = await fetch('/api/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: base64,
          mimeType: file.type,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to extract transactions');
      }

      const data = await response.json();

      if (data.transactions && data.transactions.length > 0) {
        setExtractedTransactions(data.transactions);
      } else {
        setError('No transactions found in the image. Try a clearer image or different document.');
      }
    } catch (err) {
      setError('Failed to process image. Please try again.');
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleConfirm = () => {
    onExtract(extractedTransactions);
    resetUpload();
  };

  const resetUpload = () => {
    setFile(null);
    setPreview(null);
    setExtractedTransactions([]);
    setError(null);
  };

  return (
    <div className="space-y-6">
      {/* Upload Area */}
      <Card>
        <CardHeader>
          <CardTitle>Upload Receipt or Bank Statement</CardTitle>
          <CardDescription>
            Upload an image of a receipt, bank statement, or any financial document.
            Our AI will automatically extract the transactions.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!preview ? (
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={cn(
                'border-2 border-dashed rounded-xl p-12 text-center transition-all duration-200',
                isDragging
                  ? 'border-indigo-500 bg-indigo-50'
                  : 'border-gray-300 hover:border-gray-400'
              )}
            >
              <Upload className="w-12 h-12 mx-auto text-gray-400 mb-4" />
              <p className="text-gray-600 mb-2">
                Drag and drop an image here, or{' '}
                <label className="text-indigo-600 hover:text-indigo-700 cursor-pointer font-medium">
                  browse
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                </label>
              </p>
              <p className="text-sm text-gray-400">Supports PNG, JPG, JPEG, WebP</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="relative">
                <img
                  src={preview}
                  alt="Uploaded document"
                  className="w-full max-h-96 object-contain rounded-lg border border-gray-200"
                />
                <button
                  onClick={resetUpload}
                  className="absolute top-2 right-2 p-2 bg-white rounded-full shadow-md hover:bg-gray-100 transition-colors"
                >
                  <X className="w-4 h-4 text-gray-600" />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <FileImage className="w-4 h-4" />
                  <span>{file?.name}</span>
                </div>
                {!isProcessing && extractedTransactions.length === 0 && (
                  <Button onClick={extractTransactions}>
                    Extract Transactions
                  </Button>
                )}
              </div>
            </div>
          )}

          {isProcessing && (
            <div className="flex items-center justify-center gap-3 mt-6 py-8">
              <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
              <span className="text-gray-600">Analyzing image with AI...</span>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 mt-4 p-4 bg-red-50 text-red-600 rounded-lg">
              <AlertCircle className="w-5 h-5" />
              <span>{error}</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Extracted Transactions */}
      {extractedTransactions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Extracted Transactions</CardTitle>
            <CardDescription>
              Review the extracted transactions below. Click confirm to add them to your records.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {extractedTransactions.map((tx, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        'w-3 h-3 rounded-full',
                        tx.confidence > 0.8
                          ? 'bg-emerald-500'
                          : tx.confidence > 0.5
                          ? 'bg-yellow-500'
                          : 'bg-red-500'
                      )}
                      title={`Confidence: ${Math.round(tx.confidence * 100)}%`}
                    />
                    <div>
                      <p className="font-medium text-gray-900">{tx.description}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-gray-500">
                          {CATEGORY_LABELS[tx.category]}
                        </span>
                        <span className="text-xs text-gray-400">|</span>
                        <span className="text-xs text-gray-500">{tx.date}</span>
                      </div>
                    </div>
                  </div>
                  <p
                    className={cn(
                      'font-semibold',
                      tx.type === 'income' ? 'text-emerald-600' : 'text-red-600'
                    )}
                  >
                    {tx.type === 'income' ? '+' : '-'}
                    {formatCurrency(tx.amount)}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex gap-3 mt-6">
              <Button variant="outline" onClick={resetUpload} className="flex-1">
                Cancel
              </Button>
              <Button onClick={handleConfirm} className="flex-1">
                <Check className="w-4 h-4 mr-2" />
                Confirm & Add Transactions
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
