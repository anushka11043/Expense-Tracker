const STORAGE_KEY = "daybook-transactions-v1";
const MAX_PAISE = 99_999_999_999;

const money = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
});

const shortDate = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

const fullDate = new Intl.DateTimeFormat("en-IN", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
});

const form = document.querySelector("#transaction-form");
const nameInput = document.querySelector("#name");
const amountInput = document.querySelector("#amount");
const filter = document.querySelector("#filter");
const history = document.querySelector("#transactions");
const error = document.querySelector("#error");
const storageWarning = document.querySelector("#storage-warning");
const today = document.querySelector("#today");

let transactions = loadTransactions();

function loadTransactions() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");

    if (!Array.isArray(saved)) {
      throw new Error("Invalid history");
    }

    return saved.filter((entry) =>
      entry &&
      typeof entry.id === "string" &&
      typeof entry.name === "string" &&
      ["income", "expense"].includes(entry.type) &&
      Number.isSafeInteger(entry.paise) &&
      entry.paise > 0 &&
      entry.paise <= MAX_PAISE &&
      typeof entry.date === "string" &&
      Number.isFinite(Date.parse(entry.date))
    );
  } catch {
    storageWarning.textContent = "Saved transactions could not be loaded.";
    return [];
  }
}

function saveTransactions() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
    storageWarning.textContent = "";
  } catch {
    storageWarning.textContent =
      "Changes are visible here, but this browser could not save them.";
  }
}

function updateDate() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  today.textContent = fullDate.format(now);
  today.dateTime = `${now.getFullYear()}-${month}-${day}`;
}

function renderSummary() {
  let income = 0;
  let expenses = 0;

  // Store and add whole paise to keep decimal calculations accurate.
  for (const entry of transactions) {
    if (entry.type === "income") {
      income += entry.paise;
    } else {
      expenses += entry.paise;
    }
  }

  document.querySelector("#balance").textContent =
    money.format((income - expenses) / 100);
  document.querySelector("#income").textContent = money.format(income / 100);
  document.querySelector("#expenses").textContent = money.format(expenses / 100);

  const total = income + expenses;
  const incomeShare = total ? Math.round((income / total) * 100) : 0;
  const expenseShare = total ? 100 - incomeShare : 0;

  document.querySelector("#income-share").style.width = `${incomeShare}%`;
  document.querySelector("#expense-share").style.width = `${expenseShare}%`;
  document.querySelector("#cashflow-caption").textContent = total
    ? `${incomeShare}% income · ${expenseShare}% expenses`
    : "Track your income and spending here.";
}

function createTransactionRow(entry, animate) {
  const row = document.createElement("li");
  row.className = animate ? "transaction new" : "transaction";

  const isIncome = entry.type === "income";

  const icon = document.createElement("span");
  icon.className = `icon ${entry.type}`;
  icon.textContent = isIncome ? "↙" : "↗";
  icon.setAttribute("aria-hidden", "true");

  const description = document.createElement("div");
  const name = document.createElement("strong");
  const details = document.createElement("small");

  name.textContent = entry.name;
  details.textContent = `${isIncome ? "Income" : "Expense"} · ${
    shortDate.format(new Date(entry.date))
  }`;

  description.append(name, details);

  const amount = document.createElement("span");
  amount.className = "signed";
  amount.dataset.type = entry.type;
  amount.textContent = `${isIncome ? "+" : "−"}${money.format(entry.paise / 100)}`;

  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "delete";
  remove.textContent = "×";
  remove.setAttribute("aria-label", `Delete ${entry.name}`);

  remove.addEventListener("click", () => {
    const index = Array.from(history.children).indexOf(row);

    transactions = transactions.filter((item) => item.id !== entry.id);
    saveTransactions();
    render();

    const nextRow = history.children[index] ?? history.lastElementChild;
    (nextRow?.querySelector("button") ?? filter).focus();
  });

  row.append(icon, description, amount, remove);
  return row;
}

function render(newId) {
  renderSummary();

  const visible = transactions.filter((entry) =>
    filter.value === "all" || entry.type === filter.value
  );

  const rows = visible.map((entry) =>
    createTransactionRow(entry, entry.id === newId)
  );

  history.replaceChildren(...rows);
  document.querySelector("#count").textContent =
    `${visible.length} ${visible.length === 1 ? "entry" : "entries"}`;

  document.querySelector("#empty").hidden = visible.length > 0;
  document.querySelector("#empty-title").textContent = transactions.length
    ? "No matching transactions"
    : "Your history starts here";

  document.querySelector("#empty-detail").textContent = transactions.length
    ? "Change the filter to see other entries."
    : "Add your first income or expense to get started.";
}

function showError(input, message) {
  error.textContent = message;
  input.setAttribute("aria-invalid", "true");
  input.setAttribute("aria-describedby", "error");
  input.focus();
}

function clearError() {
  error.textContent = "";

  for (const input of [nameInput, amountInput]) {
    input.removeAttribute("aria-invalid");
    input.removeAttribute("aria-describedby");
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  clearError();

  const name = nameInput.value.trim();
  const type = new FormData(form).get("type");
  const amount = amountInput.valueAsNumber;
  const paise = Math.round(Math.abs(amount) * 100);

  if (!name) {
    showError(nameInput, "Please enter a transaction name.");
    return;
  }

  if (!Number.isFinite(amount) || paise === 0 || amountInput.validity.stepMismatch) {
    showError(amountInput, "Please enter a valid non-zero amount with up to two decimal places.");
    return;
  }

  if (type === "income" && amount < 0) {
    showError(amountInput, "Please enter a positive amount for income.");
    return;
  }

  if (paise > MAX_PAISE) {
    showError(amountInput, "Please enter an amount of ₹99,99,99,999.99 or less.");
    return;
  }

  const entry = {
    id: crypto.randomUUID(),
    name,
    type,
    paise,
    date: new Date().toISOString(),
  };

  transactions.unshift(entry);
  saveTransactions();

  if (filter.value !== "all" && filter.value !== type) {
    filter.value = "all";
  }

  render(entry.id);
  nameInput.value = "";
  amountInput.value = "";
  nameInput.focus();
});

form.addEventListener("input", clearError);
filter.addEventListener("change", () => render());

window.addEventListener("storage", (event) => {
  if (event.key === STORAGE_KEY || event.key === null) {
    transactions = loadTransactions();
    render();
  }
});

updateDate();
setInterval(updateDate, 30_000);
render();