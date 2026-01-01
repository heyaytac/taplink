import { promises as fs } from 'fs';
import path from 'path';
import { Transaction } from '@/types/finance';

const DATA_DIR = path.join(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'transactions.json');

async function ensureDataDir() {
  try {
    await fs.access(DATA_DIR);
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
  }
}

export async function getTransactionsFromFile(): Promise<Transaction[]> {
  try {
    await ensureDataDir();
    const data = await fs.readFile(DATA_FILE, 'utf-8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

export async function saveTransactionsToFile(transactions: Transaction[]): Promise<void> {
  await ensureDataDir();
  await fs.writeFile(DATA_FILE, JSON.stringify(transactions, null, 2));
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
