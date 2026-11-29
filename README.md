# Cartify

A full-stack MERN e-commerce storefront and admin portal for independent streetwear apparel.

## Features

- **Customer Authentication:** Registration, login, logout, and persistent sessions.
- **Product Catalogue & Details:** Browse products by category, artist, search query, and sort order with paginated results and individual product detail pages (size, color, quantity, and stock availability).
- **Shopping Cart:** Add items with selected size/color variants, update quantities, and remove items.
- **Checkout & Order Placement:** Review cart items and total amount, then place an order.
- **Order History:** View placed orders with status (`Processing` / `Shipped`), line items, and totals.
- **Admin Dashboard:** View order statistics (total orders, processing, shipped, revenue), search and filter orders, inspect order items, and mark orders as `Shipped`.
- **Product & Inventory Management:** Create, edit, and delete products, filter by category or name, and manage stock quantities.

## Technology Stack

- **Frontend:** React, Vite, Tailwind CSS, React Router, Axios
- **Backend:** Node.js, Express
- **Database:** MongoDB, Mongoose
- **Authentication:** JWT stored in HTTP-only cookies, `bcrypt` password hashing

## Project Structure

```text
Cartify/
├── backend/
│   ├── scripts/
│   │   ├── renameProducts.js
│   │   ├── seed.js
│   │   └── updateProductImages.js
│   ├── src/
│   │   ├── controllers/
│   │   ├── db/
│   │   ├── middlewares/
│   │   ├── models/
│   │   └── routes/
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   │   ├── assets/products/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   └── pages/
│   ├── index.html
│   ├── package.json
│   ├── vercel.json
│   └── vite.config.js
├── implementation-plans/
│   └── cartify-product-image-sources.md
├── .gitignore
└── README.md
```

## Prerequisites

- Node.js (v18+ recommended)
- npm
- MongoDB (local replica set or MongoDB Atlas cluster)

## Installation

1. **Install backend dependencies:**
   ```bash
   cd backend
   npm install
   ```

2. **Install frontend dependencies:**
   ```bash
   cd frontend
   npm install
   ```

## Environment Variable Setup

1. Copy `backend/.env.example` to `backend/.env`:
   ```bash
   cd backend
   cp .env.example .env
   ```
2. Update `backend/.env` with your own values:
   - `PORT` — Backend server port (default `5000`)
   - `MONGO_URI` — MongoDB connection string targeting your `cartify` database
   - `JWT_SECRET` — Long random secret string (minimum 32 characters)
   - `JWT_EXPIRES_IN` — Token lifetime (e.g. `7d`)
   - `NODE_ENV` — `development` or `production`
   - `CLIENT_URL` — Frontend origin for local CORS (e.g. `http://localhost:5173`)
   - `ADMIN_USERNAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` — Initial admin account credentials used by the seed script

For local frontend development, ensure `frontend/.env.development` sets `VITE_API_URL=http://localhost:5000/api`.

## Seed the Database

Populate the database with the initial admin user and 12 products (safe to re-run; existing records are skipped):

```bash
cd backend
npm run seed
```

## Running the Development Servers

Start the backend and frontend in separate terminals:

```bash
# Terminal 1 — Backend (http://localhost:5000)
cd backend
npm run dev

# Terminal 2 — Frontend (http://localhost:5173)
cd frontend
npm run dev
```

## Deployment Notes

- Deploying to production requires configuring all environment variables (`MONGO_URI`, `JWT_SECRET`, `NODE_ENV=production`, etc.) on your hosting provider.
- Update `frontend/vercel.json` with your deployed production backend URL before deploying the frontend to Vercel.
