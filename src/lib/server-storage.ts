import { Redis } from '@upstash/redis';
import { Transaction } from '@/types/finance';

const TRANSACTIONS_KEY = 'finance_transactions';

function getRedis() {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!url || !token) {
    throw new Error('Upstash Redis credentials not configured');
  }

  return new Redis({ url, token });
}

export async function getTransactionsFromFile(): Promise<Transaction[]> {
  try {
    const redis = getRedis();
    const data = await redis.get<Transaction[]>(TRANSACTIONS_KEY);
    return data || [];
  } catch (error) {
    console.error('Failed to get transactions from Redis:', error);
    return [];
  }
}

export async function saveTransactionsToFile(transactions: Transaction[]): Promise<void> {
  try {
    const redis = getRedis();
    await redis.set(TRANSACTIONS_KEY, transactions);
  } catch (error) {
    console.error('Failed to save transactions to Redis:', error);
    throw error;
  }
}

export async function addTransactionToFile(transaction: Transaction): Promise<Transaction[]> {
  const transactions = await getTransactionsFromFile();
  transactions.unshift(transaction);
  await saveTransactionsToFile(transactions);
  return transactions;
}

export async function addMultipleTransactionsToFile(newTransactions: Transaction[]): Promise<Transaction[]> {
  const transactions = await getTransactionsFromFile();
  const updated = [...newTransactions, ...transactions];
  await saveTransactionsToFile(updated);
  return updated;
}

export async function updateTransactionInFile(id: string, updates: Partial<Transaction>): Promise<Transaction[]> {
  const transactions = await getTransactionsFromFile();
  const index = transactions.findIndex(t => t.id === id);
  if (index !== -1) {
    transactions[index] = { ...transactions[index], ...updates };
    await saveTransactionsToFile(transactions);
  }
  return transactions;
}

export async function deleteTransactionFromFile(id: string): Promise<Transaction[]> {
  const transactions = await getTransactionsFromFile();
  const filtered = transactions.filter(t => t.id !== id);
  await saveTransactionsToFile(filtered);
  return filtered;
}
