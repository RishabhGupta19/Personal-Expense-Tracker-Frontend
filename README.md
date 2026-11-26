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

## Vercel environment variables

Add exactly one variable in **Vercel → Project Settings → Environment Variables**:

| Key | Value | Scope |
| --- | --- | --- |
| `VITE_API_BASE_URL` | `https://expense-tracker-automated.onrender.com` | Production (and Preview if you want previews to use it) |

It is a **build-time** variable: add it before the build and redeploy after changing it. The app falls back to the same Render URL if it is absent.

There is intentionally **no token variable**. Vite embeds every `VITE_*` value in the public browser bundle, so a token supplied that way would be readable by anyone. Enter the API token on the app's Connect screen instead; it is stored only in that browser's `localStorage` and sent in the `Authorization` header. Also add your Vercel domain to the backend's `CORS_ORIGINS`.

## Notes

- The API base URL can also be overridden per device on the Connect screen; that choice is stored in `localStorage`.
- Money arrives as rupees and is converted to integer paise once at the API boundary (`src/lib/api/decode.ts`), then formatted with `Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })`.
- Dates are shown in IST; `tsPrecision: 'DATE_ONLY'` never displays a fabricated time.
- The app shell is precached; `GET /api/accounts`, `GET /api/transactions`, and `GET /api/transactions/summary` use a 3s NetworkFirst cache. Writes are disabled offline.
- Vercel deployment is configured in `vercel.json` (build `npm run build`, output `dist`, SPA rewrite).
