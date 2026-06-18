// src/category.ts
import type { Category, Transaction } from "./types";
import { StorageModule } from "./storage";

export const CategoryModule = {
  getAll(): Category[] {
    return StorageModule.getCategories();
  },

  add(name: string, limit: number): void {
    const categories = this.getAll();
    const newCategory: Category = {
      id: Date.now().toString(),
      name,
      limit,
    };
    categories.push(newCategory);
    StorageModule.saveCategories(categories);
  },

  update(id: string, name: string, limit: number): void {
    const categories = this.getAll();
    const index = categories.findIndex((c) => c.id === id);
    if (index !== -1) {
      categories[index].name = name;
      categories[index].limit = limit;
      StorageModule.saveCategories(categories);
    }
  },

  // Kiểm tra ràng buộc trước khi xóa
  delete(id: string, currentMonthTransactions: Transaction[]): boolean {
    // Nếu có giao dịch đang dùng danh mục này thì chặn không cho xóa
    const isUsed = currentMonthTransactions.some((tx) => tx.categoryId === id);
    if (isUsed) {
      return false;
    }

    const categories = this.getAll();
    const filteredCategories = categories.filter((c) => c.id !== id);
    StorageModule.saveCategories(filteredCategories);
    return true;
  },
};
