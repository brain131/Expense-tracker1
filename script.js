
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

}