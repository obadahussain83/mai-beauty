# MAI BEAUTY — Next.js

Beauty storefront and administration with Next.js, Supabase PostgreSQL and Supabase Auth. Arabic/English UI and ILS pricing.

## Setup

1. Run `npm ci` with Node.js 22.
2. Configure `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in `.env.local` using the existing Supabase project.
3. Run `npx next dev -p 3012`.
4. Sign in at `/login`. Administrators are granted access through the database's private admin membership table and land on `/account`.

The existing Supabase schema and catalog seed must be installed before running the app. Local SQLite is no longer used by the application. Keep the old local database as a backup.

## Deploy

Set both Supabase environment variables in Vercel (Production and Preview as needed). Configure the Supabase Auth Site URL and allowed callback URLs for the deployment. Run `npm run build` to verify the production build.

Customer authentication and product management are implemented; checkout, order creation, payment and shipping workflows are not complete. Product management requires an authenticated administrator and RLS policies. Full authenticated write testing is required before commercial launch.
