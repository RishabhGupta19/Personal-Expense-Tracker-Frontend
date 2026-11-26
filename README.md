# Paisa — Personal Expense Tracker Frontend

Mobile-first, installable React PWA for the Paisa expense tracker. The Express/Mongo API lives in the separate `expense_tracker_automated` repository.

## Develop

```bash
npm install
npm run dev          # http://localhost:5173
npm run typecheck
npm run test
npm run build
npm run preview
```

On first open, paste the API token on the Connect screen. It is kept in `localStorage` only and sent in the `Authorization` header — never in URLs or logs.

## Notes

- The API is expected at `VITE_API_BASE_URL` (defaults to the deployed Render backend). Set it at build time to point elsewhere.
- Money arrives as rupees and is converted to integer paise once at the API boundary (`src/lib/api/decode.ts`), then formatted with `Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })`.
- Dates are shown in IST; `tsPrecision: 'DATE_ONLY'` never displays a fabricated time.
- The app shell is precached; `GET /api/accounts`, `GET /api/transactions`, and `GET /api/transactions/summary` use a 3s NetworkFirst cache. Writes are disabled offline.
- Vercel deployment is configured in `vercel.json` (build `npm run build`, output `dist`, SPA rewrite).
