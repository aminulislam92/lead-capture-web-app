# LeadDesk — Lead Capture Web App

A lightweight full-stack starter for collecting inquiries from a public form and managing them in a simple admin table.

| Layer    | Tech                                                       |
| -------- | ---------------------------------------------------------- |
| Frontend | Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 4 |
| Backend  | Node.js, Express 5, TypeScript, Zod validation             |
| Database | PostgreSQL (plain SQL schema + migration script)           |

![Contact form](docs/screenshots/form.png)
![Admin view](docs/screenshots/admin.png)

## Features

- **Public form** (`/`): Name, Email, Message with client-side **and** server-side validation, inline field errors, loading and success states, responsive layout.
- **Admin view** (`/admin`): leads table (newest first), change status (`New` / `Contacted` / `Closed`), delete with confirmation, status summary cards that act as filters, and search.
- **REST API** with `GET`, `POST`, `PATCH`, `DELETE`, consistent JSON responses and error handling.
- **Database schema** in `backend/db/schema.sql` (idempotent, with indexes and an `updated_at` trigger) plus optional seed data.

## Project structure

```
lead-capture-web-app/
├── backend/                 Express + TypeScript API
│   ├── db/
│   │   ├── schema.sql       Table definition (migration)
│   │   └── seed.sql         Optional sample data
│   ├── src/
│   │   ├── app.ts           Express app, middleware, error handler
│   │   ├── config.ts        Environment config
│   │   ├── db.ts            PostgreSQL pool
│   │   ├── index.ts         Server entry
│   │   ├── validation.ts    Zod schemas
│   │   ├── routes/leads.ts  /api/leads endpoints
│   │   └── scripts/         migrate.ts, seed.ts
│   └── .env.example
├── frontend/                Next.js App Router
│   ├── src/app/             page.tsx (form), admin/page.tsx
│   ├── src/components/      LeadForm, LeadsTable, Header
│   ├── src/lib/             api client, types, validation
│   └── .env.example
├── docker-compose.yml       Optional local PostgreSQL
└── package.json             Convenience scripts to run both apps
```

## Local setup

### Prerequisites

- Node.js 18.18+ (20 or 22 recommended)
- PostgreSQL 14+ running locally, **or** Docker

### 1. Install dependencies

```bash
npm run install:all
```

### 2. Start PostgreSQL and create the database

With Docker (creates the `lead_capture` database for you):

```bash
docker compose up -d
```

Or with an existing PostgreSQL install:

```bash
createdb -U postgres lead_capture
```

### 3. Configure environment variables

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

Edit `backend/.env` if your PostgreSQL user, password or port differ.

### 4. Create the table (and optional sample data)

```bash
npm run db:migrate
npm run db:seed      # optional
```

You can also run the SQL directly: `psql -U postgres -d lead_capture -f backend/db/schema.sql`

### 5. Run the app

```bash
npm run dev
```

- Frontend: http://localhost:3000 (form) and http://localhost:3000/admin
- API: http://localhost:4000/api

Each app can also be run on its own with `npm run dev` inside `backend/` or `frontend/`.

## Environment variables

**backend/.env**

| Variable       | Example                                                     | Description                    |
| -------------- | ----------------------------------------------------------- | ------------------------------ |
| `PORT`         | `4000`                                                      | API port                       |
| `DATABASE_URL` | `postgresql://postgres:postgres@localhost:5432/lead_capture` | PostgreSQL connection string   |
| `CORS_ORIGIN`  | `http://localhost:3000`                                     | Allowed frontend origin(s)     |

**frontend/.env.local**

| Variable              | Example                 | Description          |
| --------------------- | ----------------------- | -------------------- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:4000` | Base URL of the API  |

## API reference

Base URL: `http://localhost:4000/api`

| Method   | Endpoint      | Description                                        |
| -------- | ------------- | -------------------------------------------------- |
| `GET`    | `/health`     | API and database health check                      |
| `GET`    | `/leads`      | List leads. Optional `?status=new&search=anna`     |
| `GET`    | `/leads/:id`  | Get one lead                                       |
| `POST`   | `/leads`      | Create a lead `{ name, email, message }`           |
| `PATCH`  | `/leads/:id`  | Update status `{ status: "new" \| "contacted" \| "closed" }` |
| `DELETE` | `/leads/:id`  | Delete a lead (returns `204`)                      |

Successful responses return `{ "data": ... }`. Errors return `{ "error": "...", "details": { "field": "message" } }`.

```bash
curl -X POST http://localhost:4000/api/leads \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane Doe","email":"jane@example.com","message":"I would like a quote."}'
```

### Validation rules

| Field     | Rule                               |
| --------- | ---------------------------------- |
| `name`    | required, 2–100 characters         |
| `email`   | required, valid email, ≤ 255 chars |
| `message` | required, 10–2000 characters       |

## Production build

```bash
npm run build
npm start --prefix backend    # API from dist/
npm start --prefix frontend   # Next.js server
```

## Notes

The admin page has no authentication, as this starter is meant to run locally. Before deploying publicly, put `/admin` and the `GET` / `PATCH` / `DELETE` endpoints behind a login (for example NextAuth or a session/JWT check in Express) and add rate limiting to `POST /api/leads`.
