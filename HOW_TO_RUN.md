# How to Run and Connect the Database

This guide explains how to configure the database and run the full-stack Ayurvade e-commerce platform.

---

## 🛠️ Step 1: Install All Dependencies

First, install the npm dependencies for the root monorepo, backend, storefront, and admin panel.
Run this command from the root of the project directory:

```bash
npm run install:all
```

---

## 💾 Step 2: Database Connection Options

You can choose between **SQLite** (quick setup, no database installation required) or **MySQL** (production-grade setup).

### Option A: SQLite (Quickest Setup)
SQLite runs locally using a file database (`dev.db`), meaning you don't need to install any database server.

1. Open [backend/prisma/schema.prisma](file:///e:/liveProject/ayurvad/backend/prisma/schema.prisma) and change the `datasource db` block (lines 1-4) to:
   ```prisma
   datasource db {
     provider = "sqlite"
     url      = "file:./dev.db"
   }
   ```
2. Open [backend/.env](file:///e:/liveProject/ayurvad/backend/.env) and change the database connection URL:
   ```env
   DATABASE_URL="file:./dev.db"
   ```
3. Initialize the database schema and seed the initial data:
   ```bash
   cd backend
   npx prisma db push
   node prisma/seed.js
   cd ..
   ```

---

### Option B: MySQL (Standard Setup)
Use this if you already have a MySQL server installed and running.

1. Ensure your local MySQL server is running and create a blank database (e.g. `ayurveda_db`).
2. Open [backend/prisma/schema.prisma](file:///e:/liveProject/ayurvad/backend/prisma/schema.prisma) and verify that the provider is set to `"mysql"`:
   ```prisma
   datasource db {
     provider = "mysql"
     url      = env("DATABASE_URL")
   }
   ```
3. Open [backend/.env](file:///e:/liveProject/ayurvad/backend/.env) and configure the connection URL with your MySQL credentials:
   ```env
   DATABASE_URL="mysql://username:password@localhost:3306/ayurveda_db"
   ```
   *Replace `username`, `password`, and `ayurveda_db` with your actual MySQL credentials.*
4. Initialize the database schema and seed the initial data:
   ```bash
   cd backend
   npx prisma db push
   node prisma/seed.js
   cd ..
   ```

---

## 🚀 Step 3: Run the Servers

Once the database is set up and seeded, start all backend and frontend servers concurrently by running this command from the root directory:

```bash
npm run dev
```

This starts:
- 🌐 **Customer Storefront:** [http://localhost:3000](http://localhost:3000)
- ⚙️ **Administrative Panel:** [http://localhost:3001](http://localhost:3001)
- 🔌 **Unified API Backend:** [http://localhost:5000](http://localhost:5000)

---

## 🔑 Default Credentials (After Seeding)

### Administrative Panel (`http://localhost:3001`)
* **Email:** `admin@ayurvade.com`
* **Password:** `admin123`

### Customer Storefront (`http://localhost:3000`)
* **Email:** `customer@example.com`
* **Password:** `customer123`
* **OTP Login:** Enter the phone number `+919876543210`. The mock OTP will print directly in your terminal log.
