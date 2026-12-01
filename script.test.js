const { ExpenseTracker } = require("./script");

describe("ExpenseTracker", () => {
  let tracker;

  beforeEach(() => {
    localStorage.clear();
    tracker = new ExpenseTracker("test_expenses");
  });

  test("adds, filters, removes, and calculates total", () => {
    const food = tracker.addExpense({ description: "Lunch", amount: 500, category: "Food" });
    tracker.addExpense({ description: "Fare", amount: 200, category: "Transport" });

    expect(tracker.filterExpenses("food")).toHaveLength(1);
    expect(tracker.calculateTotal({ category: "all" })).toBe(700);

    tracker.removeExpense(food.id);
    expect(tracker.expenses).toHaveLength(1);
    expect(tracker.calculateTotal({ category: "all" })).toBe(200);
  });
});