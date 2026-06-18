import type { Category, Transaction } from "./types";

const CATEGORY_KEY = "wallet_categories";
const TRANSACTION_PREFIX = "wallet_transactions_";

export const StorageModule = {
  getCategories(): Category[] {
    const data = localStorage.getItem(CATEGORY_KEY);
    return data ? JSON.parse(data) : [];
  },

  saveCategories(categories: Category[]): void {
    localStorage.setItem(CATEGORY_KEY, JSON.stringify(categories));
  },

  // Lưu giao dịch riêng theo từng tháng (VD: monthYear là "2026-06")
  getTransactions(monthYear: string): Transaction[] {
    const key = TRANSACTION_PREFIX + monthYear;
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  },

  saveTransactions(monthYear: string, transactions: Transaction[]): void {
    const key = TRANSACTION_PREFIX + monthYear;
    localStorage.setItem(key, JSON.stringify(transactions));
  },

  initSeedData(): void {
    if (!localStorage.getItem(CATEGORY_KEY)) {
      const defaultCategories: Category[] = [
        { id: "1", name: "Ăn uống", limit: 3000000 },
        { id: "2", name: "Đi lại", limit: 500000 },
        { id: "3", name: "Lương", limit: 0 },
      ];
      this.saveCategories(defaultCategories);
    }
  },
};
