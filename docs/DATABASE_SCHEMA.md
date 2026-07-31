# Database Schema Documentation

This document describes the MySQL database schema for the Ayurvedic E-Commerce Platform + Admin Panel, managed via Prisma ORM.

## Entity Relationship Overview

The schema is divided into 7 core domains:
1. **Users & Addresses**: Customer profiles, multiple address management, and order ties.
2. **Admin & RBAC**: Staff credentials and authorization roles (`SUPER_ADMIN`, `ORDER_MANAGER`, etc.), connected to administrative log trails.
3. **Catalog & Taxonomy**: Dual taxonomy mapping condition/goal (many-to-many) and formulation type (one-to-many) to Products, which support multiple pack-size Product Variants.
4. **Orders & Checkout**: Line item records, payment transaction stubs, status timeline histories, and billing metrics.
5. **CMS & Marketing**: Promotional banners, dynamic coupon restrictions, doctor profile bio grids, blogs, and customer reviews.
6. **Clinics & Consultations**: Doctors schedules, booked slots, and physical pharmacy branches directory.
7. **System Operations**: Automated notification logs and admin audit trails.

---

## Detailed Model Specifications

### 1. User
- `id` (Int, PK, AutoIncrement)
- `email` (String, Unique) — Customer's email.
- `phone` (String, Unique) — Customer's mobile number.
- `name` (String) — Full display name.
- `passwordHash` (String) — Hashed password using bcrypt.
- `loyaltyPoints` (Int, Default: 0) — Points accumulated from orders.
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

**Relations:**
- `addresses`: One-to-Many (`Address`)
- `orders`: One-to-Many (`Order`)
- `reviews`: One-to-Many (`Review`)
- `wishlist`: One-to-Many (`WishlistItem`)

### 2. Address
- `id` (Int, PK, AutoIncrement)
- `userId` (Int, FK) -> `User(id)`
- `recipientName` (String) — Name for deliveries.
- `phone` (String) — Recipient phone contact.
- `street` (String) — House/Office number and street details.
- `city` (String)
- `state` (String)
- `postalCode` (String) — PIN code / Postal Code.
- `country` (String, Default: "India")
- `isDefault` (Boolean, Default: false) — Primary checkout selection.

### 3. Admin
- `id` (Int, PK, AutoIncrement)
- `username` (String, Unique)
- `email` (String, Unique)
- `passwordHash` (String)
- `role` (String) — ENUM simulation: `SUPER_ADMIN`, `ORDER_MANAGER`, `INVENTORY_MANAGER`, `CONTENT_EDITOR`, `SUPPORT_AGENT`.

### 4. Category
- `id` (Int, PK, AutoIncrement)
- `name` (String)
- `slug` (String, Unique)
- `description` (String, Text, Nullable)
- `image` (String, Nullable) — Category icon or cover photo path.
- `type` (String) — Taxonomy tier: `CONDITION` (e.g. Immunity) or `FORMULATION` (e.g. Oil/Syrup).
- `parentId` (Int, FK, Nullable) -> `Category(id)` — Self-relation for subcategories.

### 5. Product
- `id` (Int, PK, AutoIncrement)
- `name` (String)
- `slug` (String, Unique)
- `shortDescription` (String, Text) — Bullet points / summary.
- `longDescription` (String, Text) — Rich text styling.
- `benefitTags` (String) — JSON array (e.g. `["Joint Care", "Relief"]`).
- `brand` (String, Default: "Ayurvade")
- `isClassical` (Boolean, Default: false) — If true, triggers mandatory dosage/safety warnings.
- `classicalReferenceText` (String, Nullable) — Textbook reference (e.g. *Sahasrayogam*).
- `composition` (String, Text) — JSON list of key ingredients.
- `indications` (String, Text) — JSON list of symptoms resolved.
- `dosageInstructions` (String, Text)
- `routeOfAdministration` (String, Default: "Oral")
- `contraindicationsPrecautions` (String, Text, Nullable)
- `storageInstructions` (String, Nullable)
- `shelfLifeMonths` (Int, Default: 36)
- `mrp` (Float) — Base manufacturer price.
- `salePrice` (Float) — Base sell-to-consumer price.
- `taxClass` (String, Default: "GST_12") — GST percentage identifiers.
- `sku` (String, Unique)
- `hsnCode` (String, Nullable)
- `stockQuantity` (Int, Default: 0)
- `lowStockThreshold` (Int, Default: 10)
- `images` (String, Text) — JSON array of photo paths.
- `videoUrl` (String, Nullable)
- `isBestSeller` (Boolean, Default: false)
- `isNewLaunch` (Boolean, Default: false)
- `isFeatured` (Boolean, Default: false)
- `isActive` (Boolean, Default: true)
- `avgRating` (Float, Default: 0.0)
- `reviewCount` (Int, Default: 0)
- `manufacturerDetails` (String, Text)
- `licenseNumber` (String, Nullable)
- `gmpCertified` (Boolean, Default: true)
- `metaTitle` (String, Nullable)
- `metaDescription` (String, Text, Nullable)
- `formulationCategoryId` (Int, FK, Nullable) -> `Category(id)`

**Relations:**
- `conditionCategories`: Many-to-Many (`Category`)
- `variants`: One-to-Many (`ProductVariant`)
- `reviews`: One-to-Many (`Review`)

### 6. ProductVariant
- `id` (Int, PK, AutoIncrement)
- `productId` (Int, FK) -> `Product(id)`
- `variantName` (String) — Size/Pack configuration (e.g., "100ml", "60 Tablets").
- `sku` (String, Unique)
- `mrp` (Float)
- `salePrice` (Float)
- `stockQuantity` (Int, Default: 0)
- `weightGrams` (Int, Default: 0)

### 7. Combo
- `id` (Int, PK, AutoIncrement)
- `name` (String)
- `slug` (String, Unique)
- `description` (String, Text)
- `images` (String, Text) — JSON array of URLs.
- `includedProducts` (String, Text) — JSON array of objects: `[{ variantId: Int, quantity: Int }]`.
- `comboMrp` (Float)
- `comboSalePrice` (Float)
- `savingsAmount` (Float)
- `isActive` (Boolean, Default: true)
- `benefitTags` (String) — JSON array.

### 8. Order
- `id` (Int, PK, AutoIncrement)
- `userId` (Int, FK, Nullable) -> `User(id)` — Nullable for guest purchases.
- `guestEmail` (String, Nullable)
- `guestPhone` (String, Nullable)
- `guestName` (String, Nullable)
- `subtotal` (Float)
- `taxAmount` (Float)
- `shippingAmount` (Float)
- `discountAmount` (Float)
- `totalAmount` (Float)
- `couponCode` (String, Nullable)
- `status` (String, Default: "PENDING") — Status list: `PENDING`, `CONFIRMED`, `PACKED`, `SHIPPED`, `DELIVERED`, `CANCELLED`, `RETURNED`.
- `paymentMethod` (String) — Payment system: `STRIPE`, `RAZORPAY`, `COD`.
- `paymentStatus` (String, Default: "PENDING") — Gateway feedback: `PENDING`, `COMPLETED`, `FAILED`, `REFUNDED`.
- `paymentId` (String, Nullable) — External Gateway transaction token.
- `shippingAddress` (String, Text) — JSON snap of the address used.
- `billingAddress` (String, Text) — JSON snap of the address used.
- `invoiceUrl` (String, Nullable)

**Relations:**
- `items`: One-to-Many (`OrderItem`)
- `timeline`: One-to-Many (`OrderStatusHistory`)

### 9. OrderItem
- `id` (Int, PK, AutoIncrement)
- `orderId` (Int, FK) -> `Order(id)`
- `productVariantId` (Int, FK) -> `ProductVariant(id)`
- `productName` (String)
- `variantName` (String)
- `price` (Float)
- `quantity` (Int)
- `taxPercentage` (Float)
- `total` (Float)

### 10. OrderStatusHistory
- `id` (Int, PK, AutoIncrement)
- `orderId` (Int, FK) -> `Order(id)`
- `status` (String)
- `comments` (String, Nullable)
- `updatedBy` (String) — Customer, System, or Staff agent.

### 11. Review
- `id` (Int, PK, AutoIncrement)
- `productId` (Int, FK) -> `Product(id)`
- `userId` (Int, FK, Nullable) -> `User(id)`
- `userName` (String)
- `rating` (Int) — Scale (1–5)
- `comment` (String, Text)
- `isVerifiedPurchase` (Boolean, Default: false)
- `isApproved` (Boolean, Default: false)

### 12. Doctor
- `id` (Int, PK, AutoIncrement)
- `name` (String)
- `photo` (String)
- `degrees` (String)
- `yearsOfExperience` (Int)
- `languages` (String) — JSON array of strings.
- `specializations` (String) — JSON array of fields.
- `bio` (String, Text)

### 13. Consultation
- `id` (Int, PK, AutoIncrement)
- `doctorId` (Int, FK) -> `Doctor(id)`
- `customerName` (String)
- `customerEmail` (String)
- `customerPhone` (String)
- `date` (String) — YYYY-MM-DD
- `timeSlot` (String) — HH:MM
- `notes` (String, Text, Nullable)
- `status` (String, Default: "BOOKED") — `BOOKED`, `COMPLETED`, `CANCELLED`.

### 14. Promotion
- `id` (Int, PK, AutoIncrement)
- `name` (String)
- `type` (String) — `PERCENTAGE`, `FLAT`, `FREE_GIFT`.
- `code` (String, Unique)
- `discountValue` (Float)
- `minCartValue` (Float)
- `freeProductVariantId` (Int, Nullable)
- `freeProductQty` (Int)
- `maxDiscount` (Float, Nullable)
- `isActive` (Boolean, Default: true)
- `expiryDate` (DateTime, Nullable)
- `bannerImage` (String, Nullable)
- `displayLocation` (String, Default: "HERO") — `HERO`, `STRIP`, `POPUP`.

### 15. Branch
- `id` (Int, PK, AutoIncrement)
- `name` (String)
- `address` (String)
- `city` (String)
- `contact` (String)
- `mapLink` (String, Text, Nullable)
- `services` (String) — JSON array of capabilities.
- `isActive` (Boolean, Default: true)

### 16. AuditLog
- `id` (Int, PK, AutoIncrement)
- `adminId` (Int, FK, Nullable) -> `Admin(id)`
- `action` (String) — e.g. `CREATE_PRODUCT`, `EDIT_CATEGORY`, `REFUND_ORDER`.
- `targetEntity` (String)
- `targetId` (Int, Nullable)
- `details` (String, Text, Nullable) — Detailed JSON differences.
