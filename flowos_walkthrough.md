# FlowOS — Complete Walkthrough

## What Is FlowOS?

FlowOS is a **cash flow forecasting and scenario planning tool** built for South African small/medium businesses and finance teams. Think of it as a mini-CFO dashboard that answers one critical question:

> **"Will I have enough money in the bank over the next 13 weeks?"**

It runs entirely in your browser — no accounts, no servers, no subscriptions. Your data stays on your machine via `localStorage`.

---

## How It Works — The Big Picture

```mermaid
flowchart LR
    A[You enter income & expenses] --> B[Engine calculates 13-week forecast]
    B --> C[Dashboard shows charts & alerts]
    B --> D[Scenario Planner compares what-if cases]
    A --> E[You record actuals when money moves]
    E --> F[Actuals view shows forecast accuracy]
```

1. **You input** your expected income and expenses (with dates and recurring options)
2. **The forecast engine** expands recurring entries across 13 weeks and calculates week-by-week balances
3. **The dashboard** visualises everything with charts and flags problems
4. **Scenarios** let you ask "what if revenue drops 25%?" or "what if expenses rise 15%?"
5. **Actuals tracking** lets you record what actually happened vs what you forecasted

---

## The 6 Views Explained

### 1. 📊 Dashboard
This is your **command centre**. At a glance you see:

| Card | What It Shows |
|------|--------------|
| **Opening Balance** | Your starting cash (set in Settings or on the dashboard) |
| **Total Inflows** | Sum of all income across the 13-week window |
| **Total Outflows** | Sum of all expenses across the 13-week window |
| **Closing Balance** | What you'll have at the end of week 13 (green = good, red = trouble) |

**Charts:**
- **13-Week Forecast Line** — Shows your closing cash balance each week. Green dots = positive, red dots = negative. The dashed amber line is your minimum buffer threshold.
- **Cash In vs Cash Out (Monthly)** — Bar chart grouping inflows/outflows by month
- **Expense Breakdown** — Doughnut chart showing where your money goes by category

**Warning Banners:**
- 🔴 **Red banner** appears if any of the next 4 weeks go below R0
- 🟡 **Amber banner** appears if cash drops below your set buffer (e.g. R50,000)

---

### 2. 💰 Cash Flow (Entries)
This is where you **add, edit, and delete** your income and expense line items.

**Adding an entry:**
1. Click **"+ Add Income"** or **"+ Add Expense"**
2. Fill in: name, category, amount (in ZAR), date, recurring option
3. Toggle **"Mark as Actual"** if the money has already moved
4. If you're VAT registered (toggled in Settings), a **VAT Inclusive** toggle appears

**Income categories:** Sales, Loans, Investments, Grants, Other
**Expense categories:** Rent, Salaries, Suppliers, Tax (PAYE/VAT), Utilities, Marketing, Other

**Filters** at the top let you narrow by type (income/expense), category, or status (forecast/actual).

**Recurring entries** are the power feature here:
- Set an entry to **Weekly** → it repeats every 7 days from the date you set
- Set to **Monthly** → it repeats on the same day each month
- The forecast engine automatically expands these across the 13-week window

---

### 3. 📈 13-Week Forecast Table
A **week-by-week spreadsheet view** of your cash position:

| Column | Meaning |
|--------|---------|
| **Week** | W1 through W13 |
| **Period** | Date range for that week (e.g. "31 Mar – 6 Apr") |
| **Opening** | Cash at the start of the week |
| **Inflows** | Total income landing that week |
| **Outflows** | Total expenses due that week |
| **Net** | Inflows minus Outflows |
| **Closing** | Opening + Net = what you end the week with |
| **Variance** | Change from previous week's closing |

**Color coding:**
- 🔴 Red background = closing balance is negative (you're in trouble)
- 🟡 Amber background = below your buffer threshold (warning zone)

**Export CSV** button downloads the table as a `.csv` file you can open in Excel.

---

### 4. 🔮 Scenario Planner
This is where you ask **"what if?"** questions. You get 3 scenarios:

- **Base Case** — Your actual forecast (0% adjustments)
- **Best Case** — e.g. revenue +20%, expenses -10%
- **Worst Case** — e.g. revenue -25%, expenses +15%

**How it works:**
- Each scenario has two sliders: **Revenue Adjustment** and **Expense Adjustment** (-50% to +50%)
- The comparison chart plots all 3 scenarios as separate lines on the same graph
- Below the chart, **warnings** tell you which scenario hits negative cash flow and in which weeks

**Example:** If your worst case shows negative cash in W8, you know you have about 8 weeks to either boost revenue or cut costs before you run into trouble.

You can rename scenarios and adjust percentages — they save automatically.

---

### 5. ✅ Actuals vs Budget
Once money actually moves (you receive payment or pay a bill), you **record the actual amount** here.

| Column | Meaning |
|--------|---------|
| **Forecasted** | What you predicted |
| **Actual** | What really happened |
| **Variance** | Difference (green = over forecast, red = under) |
| **Status** | "Recorded" or "Pending" |

**Summary cards:**
- **Forecast Accuracy %** — How close your predictions are to reality
- **Total Forecasted** vs **Total Actual** — The aggregate numbers

Click **"Record"** on any entry to open a modal where you enter the actual ZAR amount.

---

### 6. ⚙️ Settings
Configure your workspace:

| Setting | What It Does |
|---------|-------------|
| **Company Name** | Updates the sidebar branding (replaces "FlowOS") |
| **Starting Cash Balance** | Your current bank balance — the baseline for all forecasts |
| **Minimum Cash Buffer** | Alert threshold (e.g. R50,000) — triggers warnings when cash drops below |
| **Financial Year Start** | SA default is March; adjustable |
| **VAT Registered** | Toggles a VAT inclusive/exclusive option on entries (15%) |

**Data Management:**
- 📦 **Export JSON** — Downloads a full backup of all your data
- 📥 **Import JSON** — Restore from a previous backup
- 🗑️ **Clear All Data** — Wipes everything (double confirmation required)

---

## How The Forecast Engine Works

```mermaid
flowchart TD
    A[Get all entries from DB] --> B[Expand recurring entries across 13 weeks]
    B --> C[For each week, sum inflows and outflows]
    C --> D[Calculate: Opening + Inflows - Outflows = Closing]
    D --> E[Closing of Week N = Opening of Week N+1]
    E --> F[Week 1 Opening = Starting Balance from Settings]
```

**Key logic:**
1. **Week calculation** starts from the current Monday and runs 13 weeks forward
2. **Recurring expansion** takes a single entry and duplicates it at the correct intervals (every 7 days for weekly, same day next month for monthly)
3. **Balance cascading** means each week's closing balance becomes the next week's opening balance
4. **Scenario multipliers** simply multiply inflows/outflows by `(1 + adjustment%)` — so +20% revenue means all income × 1.2

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Structure** | Single HTML file (563 lines) |
| **Styling** | TailwindCSS (CDN) + custom CSS |
| **Charts** | Chart.js 4.4.7 (CDN) |
| **Typography** | Inter font (Google Fonts CDN) |
| **Logic** | Vanilla JavaScript |
| **Storage** | Browser localStorage |
| **Dependencies** | Zero — just open the file |

---

## South African Context

- All amounts in **ZAR (R)** format using `en-ZA` locale
- **VAT at 15%** toggle for registered businesses
- **PAYE/VAT** as an expense category
- Financial year defaults to **March** (SA standard)
- Designed for SMEs, sole proprietors, and finance teams

---

## Tips For Getting Started

1. **Go to Settings first** — set your company name and starting cash balance
2. **Add your recurring expenses** (rent, salaries, subscriptions) — set them as "Monthly"
3. **Add your expected income** — sales pipeline, contracts, etc.
4. **Check the Dashboard** — see your 13-week outlook instantly
5. **Play with Scenarios** — drag the worst-case sliders to stress-test your cash position
6. **Record actuals weekly** — track how accurate your forecasting is

> [!TIP]
> Export a JSON backup regularly from Settings. If you ever clear your browser data, you can restore everything from the backup file.
