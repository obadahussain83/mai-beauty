# MAI BEAUTY — Next.js

Beauty storefront and admin dashboard using the Next.js App Router, TypeScript and Tailwind CSS.

## Local development

Requires Node.js 22.13 or newer (uses built-in SQLite).

1. Run `npm ci`.
2. Run `npm run setup:admin` once and save the generated local admin password securely.
3. Run `npm run dev`.
4. Open http://localhost:3000 and visit /admin to manage the store.

The local database is created automatically in .store-data. It starts with sample products and zero inventory. The database, environment secrets, build output and dependencies are excluded from Git.

Run `npm run build` for a production build and `npm start` to serve it locally.

## Current scope

The dashboard supports products, prices, stock, existing categories and selected storefront settings. Customer authentication, orders, payments and shipping are not implemented. Supabase integration is planned, not connected. The local administrator setup is intended for local development; production requires secure deployment, persistent database storage, and hardened authentication.
