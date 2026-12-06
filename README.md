# Bill Book — AI & DS Department

A department budget and bill management web application built with **React**, **Vite**, and **Tailwind CSS**, backed by **Google Sheets** and **Google Drive** via **Google Apps Script**.

- **Live Demo:** https://billbook-aids.netlify.app

---

## Features

- **Dashboard**
  - Live KPI summary cards (`Total budget sanctioned`, `Total spent`, `Balance available`, `Top expense category`) sourced from the `summary` sheet.
  - Overall budget utilization gauge, monthly spending trend chart (Apr–Mar), and clickable 11-head category breakdown.
- **Available Budget**
  - Sanction vs. expenses vs. available balance overview across budget heads, allocation share bar, grouped comparison chart, utilization ranking, and full breakdown table.
- **Advance**
  - Tracks advances paid before bills are received separately from budget heads (`Total advanced`, `Entries`, `Settled`, `Pending`), with search, status filters, date sorting, and a dedicated **Advance Upload** modal.
- **11 Budget Head Ledger Pages**
  - `Laboratory Equipments`, `Computer Lab Software`, `Laboratory Consumable`, `Maintenance & Spares`, `Student R&D`, `Faculty R&D`, `Staff Seminar & Workshop`, `Student Seminar & Workshop`, `Industrial Visit`, `Miscellaneous Expenses`, and `SDG`.
  - Live `Budget`, `Spent`, and `Balance` KPIs from the `summary` sheet, party-name search, approval filters (`All`, `Fully signed`, `Pending`), date sorting, and a **Bill/Invoice** preview column.
- **Upload Bill Entry & Google Drive Attachments**
  - Modal form with auto-calculated totals (`Quantity × Rate`), live opening/closing balances, approval signature fields, remarks, and optional PDF/JPG invoice upload saved to Google Drive.

---

## Tech Stack

- **Frontend:** React 19, Vite 6, Tailwind CSS 4 (`@tailwindcss/vite`)
- **Backend / Storage:** Google Apps Script (`script/code_v2.gs`), Google Sheets, Google Drive
- **Hosting:** Netlify (`netlify.toml`)

---

## Project Structure

```text
BillBook/
├── netlify.toml                    # Netlify build & SPA redirect config
├── script/
│   ├── code.gs                     # Initial Apps Script (11 expense sheets)
│   └── code_v2.gs                  # Full Apps Script (expense sheets + summary + Available budget + Advance)
├── src/
│   ├── App.jsx                     # App shell, routing, state & Apps Script orchestration
│   ├── components/
│   │   ├── Sidebar.jsx             # Navigation sidebar & mobile drawer
│   │   ├── KpiGrid.jsx             # Dashboard KPI cards
│   │   ├── BudgetUtilizationCard.jsx
│   │   ├── MonthlyTrendCard.jsx
│   │   ├── CategoryBreakdownCard.jsx
│   │   ├── UploadBillModal.jsx     # Bill entry form + Drive file upload
│   │   ├── AdvanceUploadModal.jsx  # Advance entry form
│   │   └── BillPreviewModal.jsx    # Bill/Invoice viewer (Drive & local preview)
│   ├── data/
│   │   ├── dashboardData.js
│   │   ├── availableBudgetData.js
│   │   └── ledgerHeadsConfig.ts    # Sidebar-to-Google-Sheet & summary-row mapping
│   ├── hooks/
│   │   └── useLedgerEntries.ts
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── AvailableBudget.jsx
│   │   ├── Advance.tsx
│   │   ├── LedgerPage.tsx          # Reusable ledger page for all 11 budget heads
│   │   └── LaboratoryConsumable.tsx
│   └── services/
│       └── appsScriptApi.ts        # GET/POST client for VITE_APPS_SCRIPT_URL
└── package.json
```

---

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Create a `.env` file in the project root:
   ```env
   VITE_APPS_SCRIPT_URL="https://script.google.com/macros/s/<YOUR_DEPLOYMENT_ID>/exec"
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```

4. **Build for production:**
   ```bash
   npm run build
   ```

---

## Google Apps Script Setup

1. Open your Google Sheet and go to **Extensions → Apps Script**.
2. Paste the contents of [`script/code_v2.gs`](script/code_v2.gs) and configure `SPREADSHEET_ID` and `DRIVE_FOLDER_URL`.
3. Click **Deploy → New deployment → Web app**:
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
4. Copy the generated `/exec` URL into `.env` as `VITE_APPS_SCRIPT_URL`.

---

## Deployment (Netlify)

- Build command: `npm run build`
- Publish directory: `dist`
- Add `VITE_APPS_SCRIPT_URL` in **Netlify → Project configuration → Environment variables** before deploying.
