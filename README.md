# OrganicFresh — Organic Food E-Commerce Platform

A full-stack Next.js e-commerce storefront with an integrated API server, persistent demo store, and Admin Dashboard.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the storefront and [http://localhost:3000/admin](http://localhost:3000/admin) for the Admin Dashboard.

By default, the app uses the built-in Next.js demo server (`/api/*`) backed by [lib/demo-seed.ts](lib/demo-seed.ts) and persisted locally in `data/demo-db.json` (ignored by Git). To connect an external backend instead, copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_BASE_API_URL`.

## Deploy to Vercel

This project is pre-configured for Vercel via [vercel.json](vercel.json) and [next.config.ts](next.config.ts):

1. Import the repository into Vercel (from branch `main` or `dev`).
2. Add Environment Variables in Vercel Project Settings (see [.env.example](.env.example)):
   - `JWT_SECRET` — strong random string for JWT signing (recommended in production).
   - `NEXT_PUBLIC_BASE_API_URL` — optional; leave unset or `/api` to run the built-in demo API server.
3. Click **Deploy** (Build Command: `npm run build`, Output: Next.js default).

> **Note on Vercel Demo Persistence:** On Vercel's read-only serverless filesystem, demo data falls back automatically to `/tmp` (`os.tmpdir()`) per serverless instance rather than `data/demo-db.json`. Connect an external database or backend API via `NEXT_PUBLIC_BASE_API_URL` for shared multi-instance persistence.

## Demo Accounts

- **Admin**: `admin@organicfresh.demo` / `Admin@1234`
- **Customer**: `cymyfesoxo@mailinator.com` / `Pa$$w0rd!` (or `user@organicfresh.demo` / `User@1234`)
- **Email Verification Demo OTP**: `123456`

## Features

- **Storefront**: Home highlights, Shop with search/sort/grid-list view/pagination, Category filtering, Product details with image magnifier & customer reviews, Cart, Wishlist, Checkout, Orders, Profile, and Blog.
- **Demo Server (`/api/*`)**: Catalog, Categories, Highlighted Sections, Blogs, JWT Auth (`login`, `register`, `verify-email`, `refresh-token`, `forgot-password`, `reset-password`, `change-password`), User Profile, Checkout Orders, Product Reviews, and Admin CRUD endpoints.
- **Admin Dashboard (`/admin`)**: Overview KPIs, Products CRUD, Categories CRUD, Storefront Sections editor, Order status management, Blogs CRUD, Users & Reviews moderation, and one-click Demo Data Reset.
