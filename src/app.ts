import "./style.css";
import { StorageModule } from "./storage";
import { CategoryModule } from "./category";
import { TransactionModule } from "./transaction";
import { UIModule } from "./ui";

document.addEventListener("DOMContentLoaded", () => {
  // Khởi tạo dữ liệu mẫu nếu localStorage trống
  StorageModule.initSeedData();

  const monthPicker = document.getElementById(
    "monthPicker",
  ) as HTMLInputElement;

  // Đặt mặc định Month Picker là tháng hiện tại
  const today = new Date();
  const currentMonthYear = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;
  monthPicker.value = currentMonthYear;

  // Render toàn bộ giao diện lần đầu
  UIModule.renderAll(monthPicker.value);

  // Xử lý sự kiện lọc theo thời gian
  monthPicker.addEventListener("change", (e) => {
    const target = e.target as HTMLInputElement;
    if (target.value) {
      UIModule.renderAll(target.value);
    }
  });

  // Xử lý submit form Thêm Giao Dịch
  const txForm = document.getElementById("txForm") as HTMLFormElement;
  txForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const typeNode = document.querySelector(
      'input[name="txType"]:checked',
    ) as HTMLInputElement;
    const amountNode = document.getElementById("txAmount") as HTMLInputElement;
    const categoryNode = document.getElementById(
      "txCategory",
    ) as HTMLSelectElement;
    const dateNode = document.getElementById("txDate") as HTMLInputElement;
    const noteNode = document.getElementById("txNote") as HTMLInputElement;

    let amount = parseFloat(amountNode.value);
    // Chuyển thành số âm nếu là khoản chi
    if (typeNode.value === "expense") {
      amount = -Math.abs(amount);
    } else {
      amount = Math.abs(amount);
    }

    TransactionModule.add(
      monthPicker.value,
      amount,
      categoryNode.value,
      noteNode.value,
      dateNode.value,
    );

    txForm.reset();
    UIModule.renderAll(monthPicker.value);
  });

  // Xử lý submit form Quản Lý Danh Mục (Thêm/Cập nhật)
  const catForm = document.getElementById("catForm") as HTMLFormElement;
  const catIdNode = document.getElementById("catId") as HTMLInputElement;
  const catNameNode = document.getElementById("catName") as HTMLInputElement;
  const catLimitNode = document.getElementById("catLimit") as HTMLInputElement;
  const catCancelBtn = document.getElementById(
    "catCancelBtn",
  ) as HTMLButtonElement;
  const catSubmitBtn = document.getElementById(
    "catSubmitBtn",
  ) as HTMLButtonElement;

  catForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const id = catIdNode.value;
    const name = catNameNode.value.trim();
    const limit = parseFloat(catLimitNode.value) || 0;

    if (id) {
      CategoryModule.update(id, name, limit);
      catIdNode.value = "";
      catSubmitBtn.textContent = "Thêm";
      catCancelBtn.classList.add("hidden");
    } else {
      CategoryModule.add(name, limit);
    }

    catForm.reset();
    UIModule.renderAll(monthPicker.value);
  });

  // Xử lý nút Hủy khi đang sửa danh mục
  catCancelBtn.addEventListener("click", () => {
    catForm.reset();
    catIdNode.value = "";
    catSubmitBtn.textContent = "Thêm";
    catCancelBtn.classList.add("hidden");
  });

  // Bắt sự kiện Xóa/Sửa danh mục bằng Event Delegation
  const catList = document.getElementById("catList") as HTMLUListElement;
  catList.addEventListener("click", (e) => {
    const target = e.target as HTMLElement;
    const id = target.getAttribute("data-id");

    if (!id) return;

    if (target.classList.contains("delete-cat")) {
      const currentTx = TransactionModule.getAllByMonth(monthPicker.value);
      const success = CategoryModule.delete(id, currentTx);
      if (!success) {
        alert("Ràng buộc: Không thể xóa danh mục đang có giao dịch!");
      } else {
        UIModule.renderAll(monthPicker.value);
      }
    } else if (target.classList.contains("edit-cat")) {
      const categories = CategoryModule.getAll();
      const cat = categories.find((c) => c.id === id);
      if (cat) {
        catIdNode.value = cat.id;
        catNameNode.value = cat.name;
        catLimitNode.value = cat.limit.toString();
        catSubmitBtn.textContent = "Cập nhật";
        catCancelBtn.classList.remove("hidden");
      }
    }
  });

  // Bắt sự kiện Xóa giao dịch bằng Event Delegation
  const txList = document.getElementById("txList") as HTMLUListElement;
  txList.addEventListener("click", (e) => {
    const target = e.target as HTMLElement;
    if (target.classList.contains("delete-tx")) {
      const id = target.getAttribute("data-id");
      if (id && confirm("Bạn có chắc chắn muốn xóa giao dịch này?")) {
        TransactionModule.delete(monthPicker.value, id);
        UIModule.renderAll(monthPicker.value);
      }
    }
  });
});
