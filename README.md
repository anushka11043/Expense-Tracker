# Daybook — Expense Tracker

Daybook is a responsive expense tracker built with HTML, CSS, and JavaScript. It lets you record income and expenses, see your current balance in Indian rupees (₹), and review past transactions.

## Features

- Add and delete income or expense entries.
- View your current balance, total income, and total expenses.
- Filter transaction history by income or expense.
- Enter a negative amount for an expense. Daybook saves its absolute value and displays it with a minus sign.
- Get a validation message for missing names, zero amounts, or invalid amounts.
- Keep your transactions after refreshing the page using browser local storage.
- Use the dashboard on desktop or mobile, with a midnight theme, animated balance card, and smooth transaction transitions.

## Run Locally

1. Download or clone this repository.
2. Open the project folder in VS Code.
3. Open `index.html` in your browser, or right-click it and select **Open with Live Server** if you have the extension installed.

## Quick Example

1. Add **Salary** as income with an amount of `5000`.
2. Add **Groceries** as an expense with an amount of `750`.
3. Your current balance will be **₹4,250.00**.
4. Refresh the page to check that both transactions are still there.

## Project Files

| File | Purpose |
| --- | --- |
| `index.html` | Dashboard, transaction form, and history layout |
| `style.css` | Responsive styling, midnight theme, and animations |
| `script.js` | Transaction management, validation, balance calculations, and local storage |

Built by **Anushka Garg** as a JavaScript internship project.
