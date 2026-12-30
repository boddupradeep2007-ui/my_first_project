# ShopEase

Modern full-stack e-commerce demo built with React, Node.js, Express, and MongoDB.

## Setup

1. Install Node.js 20 or later.
2. Run `npm run install:all` in the project root.
3. Copy `server/.env.example` to `server/.env` and configure `MONGODB_URI`.
4. Run `npm run dev` in the project root.
5. Open `http://localhost:5173`.

The API is available at `http://localhost:5000/api`.

## Demo admin

Log in with `admin@shopease.com` and any password of at least six characters to open the admin dashboard. MongoDB is optional for frontend preview; the API automatically falls back to demo product data when it cannot connect.

## Useful scripts

- `npm run install:all` — install frontend and backend dependencies
- `npm run dev` — run React and Express together
- `npm run build` — create a production frontend build
- `npm start` — start only the Express API
