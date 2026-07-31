# REST API Documentation

The Ayurvade backend API exposes REST resources. The server boots on `http://localhost:5000/api`.

---

## 1. Authentication Endpoints (`/api/auth`)

### Post: Register Customer
- **Route:** `POST /api/auth/register`
- **Request Body:**
  ```json
  {
    "name": "Rahul Sharma",
    "email": "rahul@example.com",
    "phone": "+919876543210",
    "password": "customer123"
  }
  ```
- **Response Shape (Success):**
  ```json
  {
    "success": true,
    "message": "Account created successfully",
    "data": {
      "token": "eyJhbGciOi...",
      "user": { "id": 2, "name": "Rahul Sharma", "email": "rahul@example.com", "phone": "+919876543210", "loyaltyPoints": 0 }
    }
  }
  ```

### Post: Standard Login
- **Route:** `POST /api/auth/login`
- **Request Body:**
  ```json
  {
    "email": "customer@example.com",
    "password": "customer123"
  }
  ```

### Post: Request OTP SMS
- **Route:** `POST /api/auth/otp-request`
- **Request Body:** `{ "phone": "+919876543210" }`

### Post: Verify OTP
- **Route:** `POST /api/auth/otp-verify`
- **Request Body:** `{ "phone": "+919876543210", "otp": "123456" }`

### Post: Admin Login
- **Route:** `POST /api/auth/admin-login`
- **Request Body:** `{ "email": "admin@ayurvade.com", "password": "admin123" }`

---

## 2. Public Catalog & Content (`/api`)

### Get: List Products (with queries)
- **Route:** `GET /api/products`
- **Query Parameters:** `page`, `limit`, `sort`, `search`, `condition`, `formulation`, `minPrice`, `maxPrice`, `isBestSeller`, `isClassical`

### Get: Product Details
- **Route:** `GET /api/products/:slug`
- **Returns:** Fully populated product details, variants arrays, and moderation approved reviews.

### Get: Category trees
- **Route:** `GET /api/categories`
- **Returns:** Condition categories and Formulation categories list.

### Get: Combos list
- **Route:** `GET /api/combos`

### Get: Combo details
- **Route:** `GET /api/combos/:slug`

### Post: Book Consultation
- **Route:** `POST /api/consultations`
- **Request Body:**
  ```json
  {
    "doctorId": 1,
    "customerName": "Sanjay Dutt",
    "customerEmail": "sanjay@pune.com",
    "customerPhone": "+919833221100",
    "date": "2026-08-12",
    "timeSlot": "10:00",
    "notes": "General digestive issues"
  }
  ```

### Post: Submit Review (Protected)
- **Route:** `POST /api/reviews`
- **Headers:** `Authorization: Bearer <CustomerToken>`
- **Request Body:** `{ "productId": 1, "rating": 5, "comment": "Excellent oil!" }`

---

## 3. Checkout & Transactions (`/api`)

### Post: Calculate Checkout
- **Route:** `POST /api/checkout/calculate`
- **Request Body:**
  ```json
  {
    "items": [{ "variantId": 1, "quantity": 2 }],
    "couponCode": "WELCOME15"
  }
  ```
- **Returns:** Totals object containing subtotal, tax amounts, shipping fees, applied coupon structures, and net total.

### Post: Place Order
- **Route:** `POST /api/checkout/place`
- **Request Body:**
  ```json
  {
    "items": [{ "variantId": 1, "quantity": 2 }],
    "shippingAddress": { "recipientName": "Rahul", "phone": "9876543210", "street": "M.G. Road", "city": "Mumbai", "state": "MH", "postalCode": "400001" },
    "paymentMethod": "COD",
    "guestInfo": null
  }
  ```

---

## 4. Admin Management Dashboard (`/api/admin`)
*(All require `Authorization: Bearer <AdminToken>` header)*

### Get: Dashboard Analytics
- **Route:** `GET /api/admin/dashboard`
- **Returns:** KPI values, Recent orders feeds, Warehousing stock alerts list, and last 30 days revenue chart dataset.

### Post: Create product listing
- **Route:** `POST /api/admin/products`

### Put: Update Order status
- **Route:** `PUT /api/admin/orders/:id/status`
- **Request Body:** `{ "status": "SHIPPED", "comments": "Handed over to courier." }`

### Post: Moderate Review
- **Route:** `POST /api/admin/reviews/:id/moderate`
- **Request Body:** `{ "action": "APPROVE" }`

### Post: Adjust Stock Quantity
- **Route:** `POST /api/admin/inventory/adjust`
- **Request Body:** `{ "variantId": 1, "quantity": 20, "reason": "Replenished from main supplier warehouse." }`
