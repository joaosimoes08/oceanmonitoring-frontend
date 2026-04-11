# Getting Started

> A precise setup guide for configuring the local environment, provisioning PostgreSQL, and preparing Clerk API keys to run the Ocean Energy IoT Dashboard.

## 1. Prerequisites

Academic testing environments require strict software versioning to ensure replication validity. Please verify the following locally before proceeding:
- **Node.js**: v20 LTS or higher (required for advanced Next.js server actions and module resolutions).
- **Package Manager**: `npm` v10+ or `pnpm` v9+.
- **Database Engine**: A running instance of PostgreSQL v15+ (either natively installed, via Docker container, or Postgres.app for macOS).

## 2. Setting Up the Database

Since the project operates on a Local PostgreSQL schema for strict data sovereignty, you must manually populate the time-series schema.

1. Access your local PostgreSQL instance (e.g., via `psql` or pgAdmin).
2. Create a new database named `ocean_monitoring`.
3. Locate the `database.sql` file at the root of the project. This file contains the schema definitions, UUID extensions, and constraints.
4. Execute the SQL script against your new database to generate the core entities (`buoys`, `energy_readings`, `wave_data`, etc.).

## 3. Configuring Clerk Authentication

The frontend relies completely on Clerk to intercept and manage user authentication sessions.

1. Create a free developer account at [Clerk.com](https://clerk.com/).
2. Create a new Application (e.g., "Ocean Dashboard").
3. Navigate to **API Keys** in the Clerk dashboard.
4. Note your **Publishable Key** and **Secret Key**.

## 4. Environment Variables

Clone the `.env.example` file (or create `.env.local` manually) inside the project root:

```bash
touch .env.local
```

Populate the `.env.local` configuration mapping correctly to your services:

```env
# CLERK AUTHENTICATION (From step 3)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/login
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/login
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/energy
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/energy

# LOCAL POSTGRES DEPLOYMENT (Replace with your distinct psql credentials)
DATABASE_URL="postgres://username:password@localhost:5432/ocean_monitoring"
```

## 5. Build and Execution

**Clone and Install**
```bash
git clone https://github.com/joaosimoes08/oceanmonitoring-frontend.git
cd oceanmonitoring-frontend
npm install
```

**Booting Development Environment**
```bash
npm run dev
```

The system's UI is now locally available on [http://localhost:3002](http://localhost:3002).

## 6. Troubleshooting

- **500 Server Errors on `/energy`**: Generally implies the Node backend failed to hit your local Postgres. Verify the `DATABASE_URL` structure.
- **Infinite Redirect Loops**: Caused by missing or malformed Clerk API keys leading Next.js Middleware to continuously re-redirect unprotected routes. Verify your keys exactly match the Clerk dashboard.
