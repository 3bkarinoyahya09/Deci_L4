# Ecommerce API

A backend REST API for an e-commerce platform, built with **Node.js**, **Express**, and **MongoDB (Mongoose)** following the **MVC architecture**.

## Features

- Category & Product management (CRUD)
- Product filtering (by category, price range, search) with pagination
- Product `populate()` to embed category details
- Shopping cart (add / update / remove / clear items)
- Order checkout flow with stock verification and order status tracking
- Centralized error handling with custom `AppError` class
- Database seed script for sample data
- Postman collection with all endpoints ready to import

## Prerequisites

- Node.js v18+
- MongoDB running **locally on port 27018** (not the default 27017)

> **Why port 27018?** On this machine, port 27017 is already used by another service, so the local MongoDB instance for this project must run on **27018** instead. Start it with:
> ```bash
> mongod --port 27018 --dbpath <path-to-your-data-folder>
> ```

## Installation

1. Clone/copy the project folder.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the root (already included) with:
   ```env
   NODE_ENV=development
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27018/ecommerce_db
   ```
4. Make sure MongoDB is running on port **27018** (see above).
5. Seed the database with sample data:
   ```bash
   npm run seed
   ```
6. Start the server:
   ```bash
   npm run dev    # with nodemon (auto-restart)
   # or
   npm start      # plain node
   ```

The API will be available at: `http://localhost:5000/api`

## Environment Variables

| Variable      | Description                                  | Example                                          |
|---------------|-----------------------------------------------|---------------------------------------------------|
| `NODE_ENV`    | Application environment                       | `development`                                      |
| `PORT`        | Port the Express server listens on            | `5000`                                             |
| `MONGO_URI`   | MongoDB connection string (port **27018**)    | `mongodb://127.0.0.1:27018/ecommerce_db`           |

## Project Structure

```
ecommerce-api/
├── config/
│   └── db.js                  # MongoDB connection (port 27018)
├── models/
│   ├── Category.js
│   ├── Product.js
│   ├── Cart.js
│   └── Order.js
├── controllers/
│   ├── categoryController.js
│   ├── productController.js
│   ├── cartController.js
│   └── orderController.js
├── routes/
│   ├── categoryRoutes.js
│   ├── productRoutes.js
│   ├── cartRoutes.js
│   └── orderRoutes.js
├── middlewares/
│   ├── asyncHandler.js         # wraps async controllers
│   └── errorHandler.js         # central error handler + 404
├── utils/
│   └── AppError.js             # custom operational error class
├── seed/
│   └── seed.js                 # populates sample categories/products
├── postman_collection.json     # importable Postman collection
├── postman_environment.json    # importable Postman environment
├── .env
├── .gitignore
├── app.js                      # express app + middleware pipeline
├── server.js                   # entry point, connects DB then listens
├── package.json
└── README.md
```

## API Endpoints

### Categories
| Method | Endpoint              | Description         |
|--------|------------------------|---------------------|
| GET    | `/api/categories`      | Get all categories  |
| GET    | `/api/categories/:id`  | Get category by id  |
| POST   | `/api/categories`      | Create category     |
| PUT    | `/api/categories/:id`  | Update category     |
| DELETE | `/api/categories/:id`  | Delete category     |

### Products
| Method | Endpoint                                          | Description                          |
|--------|----------------------------------------------------|---------------------------------------|
| GET    | `/api/products`                                    | Get all products (supports filters)  |
| GET    | `/api/products?category=&minPrice=&maxPrice=&search=&page=&limit=` | Dynamic filtering + pagination |
| GET    | `/api/products/:id`                                | Get product by id (populated category)|
| POST   | `/api/products`                                    | Create product (validates category)  |
| PUT    | `/api/products/:id`                                | Update product                        |
| DELETE | `/api/products/:id`                                | Delete product                        |

### Cart
| Method | Endpoint                              | Description             |
|--------|-----------------------------------------|--------------------------|
| GET    | `/api/cart/:userId`                     | Get user's cart          |
| POST   | `/api/cart/:userId/items`               | Add item to cart         |
| PUT    | `/api/cart/:userId/items/:itemId`       | Update item quantity     |
| DELETE | `/api/cart/:userId/items/:itemId`       | Remove item from cart    |
| DELETE | `/api/cart/:userId`                     | Clear entire cart        |

### Orders
| Method | Endpoint                        | Description                              |
|--------|-----------------------------------|--------------------------------------------|
| POST   | `/api/orders`                     | Checkout (cart → order, verifies stock)   |
| GET    | `/api/orders`                     | Get all orders (optional `?userId=`)      |
| GET    | `/api/orders/:id`                 | Get single order                          |
| PATCH  | `/api/orders/:id/status`          | Update order status                       |

## Postman

1. Import `postman_collection.json` and `postman_environment.json` into Postman.
2. Select the **"Ecommerce API - Local (Mongo 27018)"** environment.
3. Run requests in this order for a full flow: Create Category → Create Product → Add to Cart → Checkout (Create Order).

## Git Workflow

```bash
git init
git add .
git commit -m "Initial commit: MVC structure, models, and DB config"
# ... meaningful commits per task ...
git tag -a v1.0.0 -m "First semester project submission"
git push origin main --tags
```
