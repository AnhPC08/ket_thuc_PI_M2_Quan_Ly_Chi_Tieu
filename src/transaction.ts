// src/transaction.ts
import type { Transaction } from "./types";
import { StorageModule } from "./storage";

export const TransactionModule = {
  getAllByMonth(monthYear: string): Transaction[] {
    const transactions = StorageModule.getTransactions(monthYear);
    // Sắp xếp giảm dần theo thời gian (mới nhất lên đầu)
    return transactions.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    );
  },

  add(
    monthYear: string,
    amount: number,
    categoryId: string,
    note: string,
    date: string,
  ): void {
    const transactions = this.getAllByMonth(monthYear);
    const newTx: Transaction = {
      id: Date.now().toString(),
      amount,
      categoryId,
      note,
      date,
    };
    transactions.push(newTx);
    StorageModule.saveTransactions(monthYear, transactions);
  },

  delete(monthYear: string, id: string): void {
    const transactions = this.getAllByMonth(monthYear);
    const filtered = transactions.filter((t) => t.id !== id);
    StorageModule.saveTransactions(monthYear, filtered);
  },

  // Tính tổng thu trong tháng (các khoản tiền dương)
  getTotalIncome(monthYear: string): number {
    const transactions = this.getAllByMonth(monthYear);
    return transactions.reduce(
      (sum, tx) => (tx.amount > 0 ? sum + tx.amount : sum),
      0,
    );
  },

  // Tính tổng chi trong tháng (các khoản tiền âm)
  getTotalExpense(monthYear: string): number {
    const transactions = this.getAllByMonth(monthYear);
    return transactions.reduce(
      (sum, tx) => (tx.amount < 0 ? sum + Math.abs(tx.amount) : sum),
      0,
    );
  },

  // Tính tổng tiền đã chi cho một danh mục cụ thể trong tháng (phục vụ cảnh báo vượt hạn mức)
  getSpentByCategory(monthYear: string, categoryId: string): number {
    const transactions = this.getAllByMonth(monthYear);
    return transactions
      .filter((tx) => tx.categoryId === categoryId && tx.amount < 0)
      .reduce((sum, tx) => sum + Math.abs(tx.amount), 0);
  },
};
