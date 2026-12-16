# Photobooth Platform (Phase 1)

Professional Photobooth Business Management Platform — foundation phase.

## Stack

- Frontend: React, TypeScript, Vite, Tailwind CSS
- Backend: Node.js, Express, TypeScript
- Database: SQLite via Prisma ORM

## Prerequisites

- Node.js 20+
- npm

## Setup

### Backend

```bash
cd backend
cp .env.example .env
# edit .env and set JWT_SECRET (and optionally SETUP_TOKEN)
npm install
npx prisma migrate deploy
npm run prisma:seed
npm run dev
```

Backend runs on http://localhost:3001.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on http://localhost:5173 and proxies /api to the backend.

## First run

Open the frontend. If no administrator exists, the login page links to initial setup. Create the first administrator account there. Subsequent users are managed from User Management (administrators only).

## Roles

- ADMINISTRATOR: full access
- OPERATOR: operational pages only
- REPORT VIEWER: read-only dashboard/reports

## Database

PostgreSQL via Supabase. Set `DATABASE_URL` in `backend/.env` to your Supabase connection string (session pooler, IPv4). Prisma migrations are in `backend/prisma/migrations`.

For local development without Supabase, use a local PostgreSQL instance and set `DATABASE_URL` accordingly.

## API

Base path `/api`. Endpoints: `/auth`, `/users`, `/roles`, `/settings`, `/dashboard`, `/system`.
