import type { BankTransaction } from "./domain";

export const LOCAL_BANK_TRANSACTIONS_KEY = "otousan-bank.transactions.v1";
export const LOCAL_BANK_TRANSACTIONS_EVENT = "otousan-bank:transactions-updated";

export function loadStoredTransactions(fallback: BankTransaction[]): BankTransaction[] {
  if (typeof window === "undefined") return fallback;

  const storedValue = window.localStorage.getItem(LOCAL_BANK_TRANSACTIONS_KEY);
  if (!storedValue) return fallback;

  try {
    const parsed = JSON.parse(storedValue);
    if (!Array.isArray(parsed)) return fallback;
    return parsed as BankTransaction[];
  } catch {
    return fallback;
  }
}

export function saveStoredTransactions(transactions: BankTransaction[]) {
  window.localStorage.setItem(LOCAL_BANK_TRANSACTIONS_KEY, JSON.stringify(transactions));
  window.dispatchEvent(new Event(LOCAL_BANK_TRANSACTIONS_EVENT));
}

export function resetStoredTransactions(fallback: BankTransaction[]) {
  saveStoredTransactions(fallback);
}
