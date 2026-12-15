# Pingo

Pingo clothing shop: web store, admin panel, and management and accounting system (POS with a barcode scanner, invoices, inventory, stock count, shifts).
One Next.js app on one domain: the store at `/`, the back office at `/admin` (staff login only).

## Stack
- Next.js 16 (App Router, Cache Components), React 19, TypeScript, Tailwind CSS 4
- Supabase: Postgres, Auth, Storage, RLS
- Vercel: deploys from `main`
- Arabic first (RTL), English second. Fonts Cairo and Baloo Bhaijaan 2 are self-hosted in `public/fonts`.

## Brand
Colors come only from the logo: blue `#2A7AAB`, orange `#F0953A`, white. Tokens live in `src/app/globals.css`.
Orange is used as a filled shape with dark text, never as text on blue.

## Local development
```bash
cp .env.example .env.local   # fill SUPABASE_SERVICE_ROLE_KEY for server actions
npm install
npm run dev
```

## Environment variables
| Name | Where | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | browser and server | project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | browser and server | public key, protected by RLS |
| `SUPABASE_SERVICE_ROLE_KEY` | server only | never commit, never expose |

## Structure
- `src/app` routes
- `src/components/store` store UI (header, hero, categories, product cards, footer)
- `src/lib` Supabase clients and store data helpers
