# BazaarBloom

A polished e-commerce storefront with a Node.js backend, JSON database, product discovery, category filtering, server-side cart persistence, and order creation.

## Run Locally

Run the Node.js server:

```bash
npm start
```

Then visit `http://localhost:5500`.

## Features

- Responsive storefront landing section
- Collection cards and featured product grid
- Backend API for products, cart, and orders
- JSON database in `data/db.json`
- Product search and category filtering from backend data
- Interactive cart drawer with server-side quantity updates
- Checkout button that creates an order and clears the cart
- Clean, lightweight HTML/CSS/JavaScript setup

## API

- `GET /api/products?search=&category=`
- `GET /api/cart/:sessionId`
- `POST /api/cart/:sessionId/items`
- `DELETE /api/cart/:sessionId/items/:productId`
- `POST /api/orders`
