
function getTodayDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
class Expense {
  constructor({ id, description, amount, category, date = getTodayDate() }) {
    this.id = id;
    this.description = description;
    this.amount = Number(amount);
    this.category = category;
    this.date = date;
  }
}
class ExpenseTracker {
  constructor(storageKey = "expenses") {
    this.storageKey = storageKey;
    this.expenses = this.load();
  }
// Load saved expenses from localStorage
load() {
  try {
    const saved = localStorage.getItem(this.storageKey);
    const items = saved ? JSON.parse(saved) : [];
    // Turn each saved object back into an Expense
    return items.map((item) => new Expense(item));
  } catch {
    return [];
  }
}

// Save expenses to localStorage
save() {
  localStorage.setItem(this.storageKey, JSON.stringify(this.expenses));
}

// Check inputs, create an Expense, add it with spread, and save
addExpense({ description, amount, category, date = getTodayDate() }) {
  const cleanDesc = (description || "").trim();
  const cleanCategory = (category || "").trim();
  const numericAmount = Number(amount);

  if (!cleanDesc) throw new Error("Please enter a description.");
  if (!numericAmount || numericAmount <= 0) throw new Error("Amount must be above 0.");
  if (!cleanCategory) throw new Error("Please select a category.");

  const expense = new Expense({
    id: Date.now() + Math.random(),
    description: cleanDesc,
    amount: numericAmount,
    category: cleanCategory,
    date
  });

  this.expenses = [...this.expenses, expense];
  this.save();
  return expense;
}

removeExpense(id) {
  this.expenses = this.expenses.filter((expense) => expense.id !== id);
  this.save();
}

filterExpenses(category = "all") {
  const chosen = category.toLowerCase();
  if (chosen === "all") return [...this.expenses];

  return this.expenses.filter(
    (expense) => expense.category.toLowerCase() === chosen
  );
}

calculateTotal({ category = "all", onlyToday = false } = {}) {
  const today = getTodayDate();
  const list = this.filterExpenses(category).filter((expense) =>
    onlyToday ? expense.date === today : true
  );

  return list.reduce((sum, { amount }) => sum + Number(amount), 0);
}

formatKSh(amount) {
  const formatted = Number(amount).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  return `KSh ${formatted}`;
}

clearAll() {
  this.expenses = [];
  localStorage.removeItem(this.storageKey);
}
}

if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", () => {
    const tracker = new ExpenseTracker();

    const form = document.getElementById("expense-form");
    const descriptionInput = document.getElementById("description");
    const amountInput = document.getElementById("amount");
    const categorySelect = document.getElementById("category");
    const filterSelect = document.getElementById("category-filter");
    const clearAllBtn = document.getElementById("clear-all-btn");
    const expenseList = document.getElementById("expense-list");
    const todayTotalEl = document.getElementById("today-total");
    const filteredTotalEl = document.getElementById("filtered-total");
    const errorEl = document.getElementById("form-error");

    function render() {
      const category = filterSelect.value;
      const items = tracker.filterExpenses(category);

      todayTotalEl.textContent = tracker.formatKSh(
        tracker.calculateTotal({ category: "all", onlyToday: true })
      );
      filteredTotalEl.textContent = tracker.formatKSh(
        tracker.calculateTotal({ category, onlyToday: false })
      );

      expenseList.textContent = "";

      if (items.length === 0) {
        const empty = document.createElement("p");
        empty.textContent = "No expenses to show.";
        expenseList.appendChild(empty);
        return;
      }

      items.forEach(({ id, description, amount, category: itemCategory, date }) => {
        const card = document.createElement("div");
        card.className = "expense-card";

        const details = document.createElement("div");

        const title = document.createElement("div");
        title.textContent = description;

        const meta = document.createElement("div");
        meta.className = "expense-meta";
        meta.textContent = `${itemCategory} • ${date} • ${tracker.formatKSh(amount)}`;

        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.className = "delete-btn";
        deleteBtn.textContent = "Delete";
        deleteBtn.addEventListener("click", () => {
          tracker.removeExpense(id);
          render();
        });

        details.append(title, meta);
        card.append(details, deleteBtn);
        expenseList.appendChild(card);
      });
    }

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      errorEl.textContent = "";

      try {
        tracker.addExpense({
          description: descriptionInput.value,
          amount: amountInput.value,
          category: categorySelect.value
        });
        form.reset();
        filterSelect.value = "all";
        render();
      } catch (error) {
        errorEl.textContent = error.message;
      }
    });

    filterSelect.addEventListener("change", render);

    clearAllBtn.addEventListener("click", () => {
      if (window.confirm("Delete all expenses?")) {
        tracker.clearAll();
        render();
      }
    });

    render();
  });
}

// Export for Jest tests
if (typeof module !== "undefined" && module.exports) {
  module.exports = { Expense, ExpenseTracker, getTodayDate };
}
