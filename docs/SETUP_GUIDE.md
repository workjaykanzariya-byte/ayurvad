# Setup & Onboarding Guide

Follow these steps to set up, database-migrate, seed data, and boot all three applications (backend, storefront, admin-panel) concurrently.

---

## 1. Prerequisites

Ensure you have **Node.js (LTS version 18 or 20+)** installed.

---

## 2. Fast-Track Setup (Out-of-the-Box)

The project is pre-configured to use **SQLite** as the development database. This allows you to run, test, and view all features end-to-end immediately without installing or configuring a MySQL server locally.

### Step 1: Install Dependencies
From the root project directory (`Ayurvade website`), run:
```bash
npm run install:all
```
This will install packages in root, backend, storefront, and admin-panel.

### Step 2: Database Initialization & Seeding
Set up the local database structure and populate it with realistic shastra products and experts data:
```bash
# Move to backend folder
cd backend

# Create dev.db and generate Prisma client
npx prisma db push

# Run the seed script
node prisma/seed.js

# Return to root
cd ..
```

### Step 3: Run the Servers
Start all servers concurrently (API on port 5000, Storefront on port 3000, Admin Panel on port 3001) by running:
```bash
npm run dev
```

---

## 3. Transition to MySQL (For Production)

To swap from development SQLite to a production MySQL database:

### Step 1: Update Environment
Edit the `backend/.env` file:
- Change the `DATABASE_URL` line:
  ```env
  DATABASE_URL="mysql://username:password@localhost:3306/ayurveda_db"
  ```
  *(Replace `username`, `password`, and database name with your active local MySQL credentials)*

### Step 2: Modify Prisma Datasource
Edit [schema.prisma](file:///d:/Office%20Work/Ayurvade%20website/backend/prisma/schema.prisma):
- Change `provider` from `"sqlite"` to `"mysql"`.
- Save the file.

### Step 3: Run Migrations
Generate the MySQL schema structure and regenerate the Prisma Client:
```bash
cd backend
npx prisma db push
node prisma/seed.js
```

---

## 4. Administrative Credentials (Seed Defaults)

For testing operations, log in to the admin panel at `http://localhost:3001` using:
- **Email:** `admin@ayurvade.com`
- **Password:** `admin123`

To buy items as a mock customer, log in at `http://localhost:3000` using:
- **Email:** `customer@example.com`
- **Password:** `customer123`
- **Or use OTP Login:** Type phone number `+919876543210` to get a mock OTP displayed directly on screen in the terminal log.
