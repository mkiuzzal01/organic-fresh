# OrganicFresh — Organic Food E-Commerce Platform

A full-stack Next.js e-commerce storefront with an integrated API server, persistent demo store, and Admin Dashboard.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the storefront and [http://localhost:3000/admin](http://localhost:3000/admin) for the Admin Dashboard.

By default, the app uses the built-in Next.js demo server (`/api/*`) backed by [lib/demo-seed.ts](lib/demo-seed.ts) and persisted at runtime in `data/demo-db.json`. To connect an external backend instead, set `NEXT_PUBLIC_BASE_API_URL` in `.env.local`.

## Demo Accounts

- **Admin**: `admin@organicfresh.demo` / `Admin@1234`
- **Customer**: `cymyfesoxo@mailinator.com` / `Pa$$w0rd!` (or `user@organicfresh.demo` / `User@1234`)
- **Email Verification Demo OTP**: `123456`

## Features

- **Storefront**: Home highlights, Shop with search/sort/grid-list view/pagination, Category filtering, Product details with image magnifier & customer reviews, Cart, Wishlist, Checkout, Orders, Profile, and Blog.
- **Demo Server (`/api/*`)**: Catalog, Categories, Highlighted Sections, Blogs, JWT Auth (`login`, `register`, `verify-email`, `refresh-token`, `forgot-password`, `reset-password`, `change-password`), User Profile, Checkout Orders, Product Reviews, and Admin CRUD endpoints.
- **Admin Dashboard (`/admin`)**: Overview KPIs, Products CRUD, Categories CRUD, Storefront Sections editor, Order status management, Blogs CRUD, Users & Reviews moderation, and one-click Demo Data Reset.
