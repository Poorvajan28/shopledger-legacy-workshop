# ShopLedger

## Stack

- Node.js application using Express and `body-parser`.
- A static browser UI in `public/` communicates with JSON endpoints under `/api`.
- Business data is stored locally in `data/db.json`.

## Module map

- `server.js`: application entry point, static-file hosting, API router mounting, and printable invoice route.
- `config.js`: port, shop details, tax slabs, inventory defaults, coupons, and the export key.
- `routes/`: HTTP endpoints for products, orders, customers, and reports.
- `lib/`: business logic for storage, inventory, pricing, coupons, tax, orders, ledger, invoices, reports, and dates.
- `public/`: the HTML, JavaScript, and CSS for the browser UI.
- `data/db.json`: products, orders, customers, settlements, and audit records.

## Commands

- `npm start` — runs `node server.js` (the configured default port is 3000).
- `npm test` — currently exits with an error because no test command is configured.

## Change rules

- Write characterization tests before changing behaviour.
- Change only the module the ticket is about.
- Tests must never read, write, or otherwise touch `data/db.json`.
- Add no dependencies.
