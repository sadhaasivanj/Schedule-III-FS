# Schedule III statement builder

Web app that prepares Schedule III (Division I, non-Ind AS) financial statements from a trial balance.

**Created by [Sadhaasivan J](https://sadhaasivanj.github.io/)**, Lead Internal Auditor and Finance Lead

**Live app:** https://sadhaasivanj.github.io/Schedule-III-FS/

1. Upload a trial balance (Excel or CSV)
2. Map each ledger to Type 1, Type 2, Class 1 and Class 2
3. Enter closing stock, ageing, shares and adjustments
4. Download the balance sheet, profit and loss, cash flow and notes as Excel (figures only) or PDF

## Run

Open `index.html` in a browser. There is nothing to install. An internet connection is needed for the Excel and PDF libraries and the fonts.

## Host

Hosted on GitHub Pages from the `main` branch, root folder.

## Change the code

`index.html` is made from the files in `src`. After editing them, run `node build.js`.

| File | What it holds |
|---|---|
| `src/engine.js` | Schedule heads, industry lines, automatic mapping rules, calculations, checks |
| `src/report.js` | Statement layout, Excel and PDF export |
| `src/app.js` | Screens |
| `src/style.css`, `src/shell.html` | Appearance and page frame |

## Data

Company data stays in the browser that entered it. Use "Save company file" as the backup. Do not commit trial balances or company files; `.gitignore` blocks the common formats.

## Copyright

© 2026 Sadhaasivan J. All rights reserved. See `LICENSE`.
