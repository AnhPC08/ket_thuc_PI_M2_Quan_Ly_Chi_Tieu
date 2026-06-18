// src/ui.ts
import { CategoryModule } from "./category";
import { TransactionModule } from "./transaction";

// Hàm hỗ trợ format tiền tệ Việt Nam
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(amount);
};

export const UIModule = {
  renderDashboard(monthYear: string) {
    const income = TransactionModule.getTotalIncome(monthYear);
    const expense = TransactionModule.getTotalExpense(monthYear);
    const balance = income - expense;

    const balanceEl = document.getElementById(
      "balance",
    ) as HTMLParagraphElement;
    const incomeEl = document.getElementById(
      "totalIncome",
    ) as HTMLParagraphElement;
    const expenseEl = document.getElementById(
      "totalExpense",
    ) as HTMLParagraphElement;

    balanceEl.textContent = formatCurrency(balance);
    incomeEl.textContent = formatCurrency(income);
    expenseEl.textContent = formatCurrency(expense);

    // Đổi màu số dư: Dương màu xanh, Âm màu đỏ
    balanceEl.className =
      balance >= 0
        ? "text-2xl font-bold text-green-500"
        : "text-2xl font-bold text-red-500";

    // Xử lý thanh tiến trình ngân sách tổng
    const categories = CategoryModule.getAll();
    const totalBudget = categories.reduce((sum, cat) => sum + cat.limit, 0);

    const budgetStatusEl = document.getElementById(
      "budgetStatus",
    ) as HTMLSpanElement;
    const budgetProgressEl = document.getElementById(
      "budgetProgress",
    ) as HTMLDivElement;

    if (totalBudget > 0) {
      const percent = Math.min((expense / totalBudget) * 100, 100);
      budgetProgressEl.style.width = `${percent}%`;

      if (expense > totalBudget) {
        budgetStatusEl.textContent = "Vượt";
        budgetStatusEl.className = "font-bold text-red-500";
        budgetProgressEl.className =
          "bg-red-500 h-4 transition-all duration-300";
      } else {
        budgetStatusEl.textContent = "Đạt";
        budgetStatusEl.className = "font-bold text-green-500";
        budgetProgressEl.className =
          "bg-blue-500 h-4 transition-all duration-300";
      }
    } else {
      budgetStatusEl.textContent = "Chưa thiết lập";
      budgetProgressEl.style.width = "0%";
    }
  },

  renderCategoryDropdown() {
    const categories = CategoryModule.getAll();
    const selectEl = document.getElementById("txCategory") as HTMLSelectElement;

    selectEl.innerHTML = '<option value="">-- Chọn danh mục --</option>';

    categories.forEach((cat) => {
      const option = document.createElement("option");
      option.value = cat.id;
      option.textContent = cat.name;
      selectEl.appendChild(option);
    });
  },

  renderCategoryList(monthYear: string) {
    const categories = CategoryModule.getAll();
    const listEl = document.getElementById("catList") as HTMLUListElement;
    listEl.innerHTML = "";

    categories.forEach((cat) => {
      const spent = TransactionModule.getSpentByCategory(monthYear, cat.id);
      const isOverLimit = cat.limit > 0 && spent > cat.limit;

      const li = document.createElement("li");
      li.className =
        "flex justify-between items-center p-3 border rounded bg-gray-50";

      // In đậm và tô đỏ nếu vượt hạn mức
      li.innerHTML = `
                <div>
                    <p class="font-bold">${cat.name}</p>
                    <p class="text-sm ${isOverLimit ? "text-red-500 font-bold" : "text-gray-600"}">
                        Đã chi: ${formatCurrency(spent)} / ${cat.limit > 0 ? formatCurrency(cat.limit) : "Không giới hạn"}
                        ${isOverLimit ? " (Vượt!)" : ""}
                    </p>
                </div>
                <div class="flex gap-2">
                    <button class="edit-cat text-blue-500 text-sm font-semibold hover:underline" data-id="${cat.id}">Sửa</button>
                    <button class="delete-cat text-red-500 text-sm font-semibold hover:underline" data-id="${cat.id}">Xóa</button>
                </div>
            `;
      listEl.appendChild(li);
    });
  },

  renderTransactionList(monthYear: string) {
    const transactions = TransactionModule.getAllByMonth(monthYear);
    const listEl = document.getElementById("txList") as HTMLUListElement;
    const categories = CategoryModule.getAll();

    listEl.innerHTML = "";

    transactions.forEach((tx) => {
      const category = categories.find((c) => c.id === tx.categoryId);
      const catName = category ? category.name : "Danh mục đã xóa";
      const isIncome = tx.amount > 0;

      const li = document.createElement("li");
      li.className =
        "flex justify-between items-center p-3 border rounded bg-gray-50";

      li.innerHTML = `
                <div>
                    <p class="font-bold">${catName} <span class="text-xs text-gray-500 font-normal">(${tx.date})</span></p>
                    <p class="text-sm text-gray-600">${tx.note || "Không có ghi chú"}</p>
                </div>
                <div class="flex items-center gap-4">
                    <span class="font-bold ${isIncome ? "text-green-500" : "text-red-500"}">
                        ${isIncome ? "+" : ""}${formatCurrency(tx.amount)}
                    </span>
                    <button class="delete-tx text-red-500 text-sm font-semibold hover:underline" data-id="${tx.id}">Xóa</button>
                </div>
            `;
      listEl.appendChild(li);
    });
  },

  // Hàm gọi gộp để update toàn bộ màn hình
  renderAll(monthYear: string) {
    this.renderDashboard(monthYear);
    this.renderCategoryDropdown();
    this.renderCategoryList(monthYear);
    this.renderTransactionList(monthYear);
  },
};
