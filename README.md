# AndroFlow AI

AndroFlow AI is a career operating system for students and early-career candidates managing job applications, networking, analytics, and employer sponsorship research in one focused workspace.

The project is currently in active development and is being stabilized for production. The current implementation includes a React frontend, an Express backend, PostgreSQL persistence, and reproducible database migrations.

## Core Features

- Application Tracking: manage companies, roles, statuses, deadlines, links, sponsorship needs, and notes.
- Networking CRM: track contacts, relationship status, outreach cadence, follow-up dates, and notes.
- Analytics Dashboard: summarize application pipeline health, status distribution, and job-search progress.
- Sponsorship Intelligence: query normalized company sponsorship profiles and recent H-1B filing history.

## Tech Stack

- React
- Vite
- Tailwind CSS
- Node.js
- Express
- PostgreSQL
- Neon

## Architecture Overview

AndroFlow is split into a Vite frontend and a small Express API.

- `src/` contains the React application, page views, shared UI components, and frontend utilities.
- `src/config/api.js` centralizes frontend API URL configuration with `VITE_API_BASE_URL`.
- `backend/app.js` defines the Express app, middleware, route mounting, root route, and 404 handling.
- `backend/server.js` owns process startup and server listening.
- `backend/routes/` contains route groups for health, applications, contacts, and sponsorship.
- `backend/services/` contains backend service logic where route handlers should not own domain/query behavior.
- `backend/migration/` contains ordered PostgreSQL migration files.
- `backend/migrate.js` applies migrations in filename order and records successful runs in `schema_migrations`.

## Database Migrations

Database schema changes live in `backend/migration/` and are applied with the backend migration runner.

From the backend directory:

```bash
npm run migrate
```

The migration runner:

- reads migration files in deterministic filename order
- skips migrations already recorded in `schema_migrations`
- runs each migration and its tracking insert in one transaction
- stops immediately on failure

Do not run migrations against production without confirming the target `DATABASE_URL`.

## Environment Variables

Create local `.env` files from placeholders only. Never commit real `.env` files.

Frontend `.env` example:

```bash
VITE_API_BASE_URL=http://localhost:5001
```

Backend `.env` example:

```bash
DATABASE_URL=postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=verify-full
CLIENT_ORIGIN=http://localhost:5173
PORT=5001
```

For Neon production databases, the connection string should define TLS behavior, preferably with `sslmode=verify-full` when supported by the deployment environment.

## Running Locally

Install frontend dependencies from the project root:

```bash
npm install
```

Run the frontend:

```bash
npm run dev
```

Install backend dependencies:

```bash
cd backend
npm install
```

Run database migrations:

```bash
npm run migrate
```

Run the backend:

```bash
npm run dev
```

By default, the frontend runs on Vite's local dev server and the backend uses port `5001`.

## Validation

From the project root:

```bash
npm run lint
npm run build
```

Backend syntax can also be checked directly with Node:

```bash
node --check backend/server.js
node --check backend/app.js
```

## Screenshots

Screenshots are planned for the public repository README.

- Dashboard screenshot: pending
- Application tracker screenshot: pending
- Networking CRM screenshot: pending
- Sponsorship intelligence screenshot: pending

## Security Notes

- `.env` files must never be committed.
- Do not expose `DATABASE_URL`, API credentials, tokens, passwords, or private connection strings.
- Frontend environment variables are public at build time; only use them for non-secret configuration.
- Production database credentials should be rotated if they are ever accidentally committed or exposed.

## Current Status

AndroFlow AI is in active development. Recent work has focused on production readiness: reproducible PostgreSQL migrations, normalized sponsorship data architecture, centralized frontend API configuration, safer database connection handling, and incremental backend route/service extraction.

## Planned Roadmap

These items are planned and are not represented as completed features:

- richer tests for backend routes and services
- screenshots and deployment documentation
- production deployment configuration
- authentication and user-owned data boundaries
- additional AI-assisted workflows after the core platform is stable
