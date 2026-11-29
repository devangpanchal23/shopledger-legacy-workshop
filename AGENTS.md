# Repository Guidelines

## Stack

ShopLedger uses Node.js with CommonJS modules, Express 4, and body-parser. Its browser UI is plain HTML, CSS, and JavaScript. Runtime data is stored in `data/db.json` through synchronous filesystem reads and writes; there is no database server or frontend framework.

## Module Map

- `server.js` starts Express, serves `public/`, and mounts routes.
- `routes/` contains the products, orders, customers, and reports API handlers.
- `lib/` contains order, inventory, pricing, coupon, tax, ledger, date, invoice, report, and JSON store logic.
- `config.js` contains port, shop, tax, inventory, and coupon settings.
- `public/` contains the UI; `data/db.json` contains local application records.

## Commands

- `npm start` runs `node server.js` (default port `3000`; override with `PORT`).
- `npm test` is currently a placeholder that exits with an error; no test framework or build/lint command is configured.

## Change Rules

- Before changing behaviour, write characterization tests that capture the current behaviour.
- Change only the module the ticket is about; avoid unrelated edits and cross-module cleanup.
- Tests must never read from or write to `data/db.json`. Use isolated fixtures or temporary data instead.
- Add no dependencies. Use the existing stack and Node.js built-ins.

## Coding Style & Naming Conventions
Match the existing JavaScript style: CommonS require/module, exports, semicolons, single quotes, and two-space indentation. Use descriptive lower camelCase for functions and variables, and lowercase module filenames such as lib/ inventory. js. Keep route files focused on request parsing, response status, and calling the relevant library functions. Preserve the JSON database's formatted structure when editing fixtures.
## Testing Guidelines
No test framework, test directory, or coverage requirement is present. If you add tests, first add an explicit test runner and command, and name test files clearly (for example, inventory. test. js). For changes involving billing, tax, stock, or ledger behavior, manually verify representative success and error cases and avoid leaving test transactions in data/db. j son.
## Commit & Pull Request Guidelines
Recent commits use short, imperative or descriptive subject lines (for example, support hsn gst slabs and coupon maxDiscount caps). Keep commits focused and summarize the behavior changed. Pull requests should explain the user-visible change, note affected API or data behavior, link any relevant issue, and include screenshots for Ul changes. State the checks performed and any manual verification.
## Configuration & Data Safety
config. js includes shop details and an admin key, while data/db. j son contains application records. Do not add real credentials or customer data to commits. Use a disposable copy or backup when manually exercising write or reset endpoints.
## Additional Rules
1. Never push to git. Tell me the commands, even if I am asking you to push.
2. Always go through the architecture diagram before giving a response to me.