# Electro Hub

An electronics storefront built with React, Vite, and a local SQLite API. The development command starts both the Vite client and the Node API.

## Run locally

Requirements: Node.js 22.13+ (Node 24 LTS recommended).

1. Run `npm install`.
2. Copy `.env.example` to `.env`.
3. Set a unique `ADMIN_EMAIL` and a strong `ADMIN_PASSWORD` in `.env`.
4. Run `npm run dev` and open the Vite URL printed in the terminal.

SQLite is created at `data/electro-hub.sqlite` on first start. The active catalog contains 1,200 products across 10 categories, with an image, EGP sample price, stock quantity, description and sample rating for every listing. It combines the 300 supplied ABO products with 900 generated products. All EGP prices, stock counts and ratings are generated demo values, not verified live offers. Product photography is attributed to Amazon Berkeley Objects (ABO) under CC BY 4.0.

Run `npm run catalog:generate` to rebuild `data/electro_hub_catalog.json` from the supplied `data/technova_products_abo_300.json` file. The API imports the generated catalog at startup when its active product count differs from the catalog count.

## Accounts and dashboards

Create a customer account from **Sign In**. Sessions use an HTTP-only, same-site cookie. Passwords are stored as salted scrypt hashes. Each customer has a private dashboard at `/dashboard`, which summarizes their saved products, favorite categories and brands, recent activity, order totals, and recommendations.

The administrator account is created or promoted from the `.env` credentials when the API starts. The admin analytics screen is at `/admin` and is restricted to that account. It shows store totals, popular products/categories, and each customer's favorite count and top interests. Do not use example credentials in a deployed environment.

## API

- `GET /api/products`, `/api/products/:id`, `/api/categories`, `/api/brands`
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/me`
- `GET /api/favorites`, `PUT|DELETE /api/favorites/:productId`
- `GET /api/dashboard`, `GET /api/admin/analytics`
- `GET /api/cart`, `PUT /api/cart/:productId`, `POST /api/orders`, `GET /api/orders`

The schema stores users, sessions, products, favorites, product events, carts, orders, and order items. Recommendations score products using a customer's favorite categories and brands, then include highly rated products as a fallback for new accounts.
