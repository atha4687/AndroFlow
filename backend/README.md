# AndroFlow AI Backend

This directory contains the Express API, PostgreSQL connection setup, migration runner, route modules, and backend services for AndroFlow AI.

## Key Files

- `server.js`: process startup and `app.listen(...)`
- `app.js`: Express app setup, middleware, route mounting, root route, and 404 handler
- `db.js`: shared PostgreSQL pool using `DATABASE_URL`
- `migrate.js`: production-oriented SQL migration runner
- `routes/`: health, applications, contacts, and sponsorship routes
- `services/`: backend domain/query logic extracted from routes
- `migration/`: ordered PostgreSQL migration files

## Environment

Create `backend/.env` locally. Do not commit it.

```bash
DATABASE_URL=postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=verify-full
CLIENT_ORIGIN=http://localhost:5173
PORT=5001
```

## Commands

```bash
npm install
npm run migrate
npm run dev
```

Use `npm run start` for a non-watch server process.
