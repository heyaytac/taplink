import { Redis } from '@upstash/redis';
import { Transaction, CustomCategory } from '@/types/finance';

const TRANSACTIONS_KEY = 'finance_transactions';
const CATEGORIES_KEY = 'finance_custom_categories';

function getRedis() {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!url || !token) {
    throw new Error('Upstash Redis credentials not configured');
  }

  return new Redis({ url, token });
}

// Transaction functions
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

// Custom category functions
export async function getCustomCategories(): Promise<CustomCategory[]> {
  try {
    const redis = getRedis();
    const data = await redis.get<CustomCategory[]>(CATEGORIES_KEY);
    return data || [];
  } catch (error) {
    console.error('Failed to get categories from Redis:', error);
    return [];
  }
}

export async function saveCustomCategories(categories: CustomCategory[]): Promise<void> {
  try {
    const redis = getRedis();
    await redis.set(CATEGORIES_KEY, categories);
  } catch (error) {
    console.error('Failed to save categories to Redis:', error);
    throw error;
  }
}

export async function addCustomCategory(category: CustomCategory): Promise<CustomCategory[]> {
  const categories = await getCustomCategories();
  categories.push(category);
  await saveCustomCategories(categories);
  return categories;
}

export async function deleteCustomCategory(id: string): Promise<CustomCategory[]> {
  const categories = await getCustomCategories();
  const filtered = categories.filter(c => c.id !== id);
  await saveCustomCategories(filtered);
  return filtered;
}
