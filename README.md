# Ayurvade — Full-Stack D2C Ayurvedic Storefront & Admin Platform

This repository contains a complete, production-ready, full-stack D2C Ayurvedic medicine e-commerce storefront and internal administrative operations panel.

---

## Repository Structure

The workspace follows a clean monorepo folder layout:

```
/project-root
  /backend              - Express REST API with Prisma ORM and SQLite/MySQL support.
  /storefront           - Customer storefront React client (port 3000) using Tailwind CSS.
  /admin-panel          - Internal management React dashboard (port 3001).
  /docs                 - Technical guides (API, Database, Setup).
  package.json          - Monorepo task orchestration.
  README.md             - Overall repository overview.
```

---

## Core Technical Features

1. **Dual Taxonomy Cataloging**: Seamlessly browse and filter products by medical **condition/goal** (Immunity, Joint Care) AND **formulation type** (Oils, Churna, Arishtam).
2. **Clinical Sizing Variants**: Sizing packages and strengths (100ml vs 200ml, 30 tablets vs 60 tablets) mapped with dynamic SKUs.
3. **Medical Regulatory Disclaimers**: Automatic disclaimer prompts triggered on PDP templates for classical medicines (`isClassical = true`).
4. **Operations Hub KPIs**: Vercel/Linear design style card matrices showing Today's revenue, order numbers, low stock warehouse flags, and Recharts statistics.
5. **Atomic Transactions**: Safety checks verify stock levels before decrementing stock values and registering billing orders inside database transaction wrappers.
6. **Payment Gateways Sandbox**: Razorpay and Stripe transaction pipelines abstracting validation calls.

---

## Quick Setup Instructions

Get the complete application running locally in less than 3 minutes:

1. **Install Dependencies**:
   ```bash
   npm run install:all
   ```
2. **Setup Database (Prisma SQLite)**:
   ```bash
   cd backend
   npx prisma db push
   node prisma/seed.js
   cd ..
   ```
3. **Run Dev Servers Concurrently**:
   ```bash
   npm run dev
   ```
   * - Public D2C Storefront: http://localhost:3000
   * - Administrative Ops Panel: http://localhost:3001
   * - Unified API Core Server: http://localhost:5000

For a detailed walkthrough, view the [Setup Guide](file:///d:/Office%20Work/Ayurvade%20website/docs/SETUP_GUIDE.md).
For database models and indexes, view the [Database Schema](file:///d:/Office%20Work/Ayurvade%20website/docs/DATABASE_SCHEMA.md).
For request endpoint payloads, view the [API Documentation](file:///d:/Office%20Work/Ayurvade%20website/docs/API_DOCUMENTATION.md).
