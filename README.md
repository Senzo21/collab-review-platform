# Collaborative Code Review Platform (Node.js + TypeScript)

This is a ready-to-run scaffold for a **Collaborative Code Review Platform**.
It includes:
- REST API (Express + TypeScript)
- PostgreSQL schema (plain SQL)
- WebSocket (socket.io) integration for live notifications
- Auth (JWT), Projects, Submissions, Comments, Reviews, Notifications
- Postman collection for quick testing

## Quick start (Windows)

1. Install Node.js (v18+) and PostgreSQL.
2. Create the database (example using psql or pgAdmin):
   - Database name: **collab_review_db**
   - Use the `migrations/001_initial_schema.sql` to create tables:
     - In psql: `psql postgresql://postgres:postgres@localhost:5432/collab_review_db -f migrations/001_initial_schema.sql`
3. Copy `.env.example` to `.env` and edit if needed.
4. Install dependencies:
   ```bash
   npm install
   ```
5. Start in development mode:
   ```bash
   npm run dev
   ```
6. Import the Postman collection located in `postman/` to test endpoints quickly.

## Default credentials & notes
- The project uses `.env.example` defaults: DB user `postgres`, password `postgres`.
- Data is persistent in PostgreSQL; be sure to migrate before running.
- See `src/` for controllers and socket helpers.

Happy testing! 🚀
