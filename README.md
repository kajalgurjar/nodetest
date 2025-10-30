# Advanced E-Commerce API

This is a scalable and robust E-Commerce API built with Node.js and MongoDB, featuring asynchronous processing and complex state management.

## Features

- JWT-based Authentication & Authorization
- Role-based Access Control (User vs. Admin)
- Complex Order State Management
- Inventory Reservation System
- Advanced Database Transactions
- Background Job Processing
- Rate Limiting
- Input Validation
- Error Handling
- Pagination, Sorting, and Filtering

## Prerequisites

- Node.js (v14+)
- MongoDB (v4+)
- Redis (for Bull queue)

## Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a .env file with the following variables:
   ```
   PORT=3000
   MONGODB_URI=mongodb://localhost:27017/ecommerce
   JWT_SECRET=your_jwt_secret_key
   JWT_EXPIRY=24h
   ORDER_PAYMENT_TIMEOUT=900000
   ```
4. Start the server:
   ```bash
   npm start
   ```

## API Endpoints

### Authentication
- POST /auth/register - Create a new user account
- POST /auth/login - Log in a user and return a JWT

### Products
- GET /products - List all products (public)
- POST /products - Add a new product (admin only)
- PUT /products/:id - Update a product (admin only)
- DELETE /products/:id - Delete a product (admin only)

### Cart
- GET /cart - View cart contents (user only)
- POST /cart/items - Add item to cart (user only)
- DELETE /cart/items/:productId - Remove item from cart (user only)

### Orders
- POST /orders/checkout - Create order from cart (user only)
- POST /orders/:id/pay - Process payment for order (user only)
- GET /orders - View order history (user only)
- GET /orders/:id - Get order details (user only)

### Admin
- GET /admin/orders - View all orders (admin only)
- PATCH /admin/orders/:id/status - Update order status (admin only)

## Error Handling

The API uses a centralized error handling middleware that provides consistent error responses:

```json
{
    "error": "Error Type",
    "message": "Detailed error message",
    "details": "Additional error details (if any)"
}
```

## Data Models

### User
- name: String
- email: String (unique)
- password: String (hashed)
- role: String (USER/ADMIN)

### Product
- name: String
- price: Number
- description: String
- availableStock: Number
- reservedStock: Number

### Cart
- userId: ObjectId
- items: Array of { productId, quantity }

### Order
- userId: ObjectId
- items: Array of { productId, quantity, priceAtPurchase }
- totalAmount: Number
- status: String (PENDING_PAYMENT/PAID/SHIPPED/DELIVERED/CANCELLED)
- paymentExpiresAt: Date

### Payment
- orderId: ObjectId
- transactionId: String
- amount: Number
- status: String (SUCCESS/FAILED)

## Security Features

- JWT-based authentication
- Password hashing using bcrypt
- Rate limiting
- Helmet security headers
- CORS protection
- Input validation using Joi
- Role-based access control

## Background Jobs

The application uses Bull for processing background jobs:
- Email notifications for order confirmation
- Handling expired payment orders

## Transaction Management

All critical operations (checkout, payment) are handled using MongoDB transactions to ensure data consistency.

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a new Pull Request


