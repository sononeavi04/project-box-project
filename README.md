# ProjectBox — Electronics Rental Platform for Students

A complete, working rental platform for college electronics: catalog with live availability,
date-based pricing, student accounts, rental workflow, admin dashboard, and manual pickup payments.
Built with **React + Vite + Tailwind CSS** on the frontend and **Node.js + Express** on the backend,
with **SQLite** (built into Node.js) as the database.

---

## 1. Requirements (Windows 11)

| Tool | Version | Notes |
|---|---|---|
| Node.js | **22 or newer** (24 LTS recommended) | https://nodejs.org — use the "LTS" installer, keep "Add to PATH" checked |
| npm | comes with Node | verify with `npm -v` |
| Google Chrome | any recent version | for viewing the site |

The database needs **no server, no installer and no credentials** — see section 5.

### Check your Node version first

Open **PowerShell** and run:

```powershell
node -v
```

You must see `v22.x`, `v24.x` or higher. If you see `v20` or lower, reinstall Node from nodejs.org.
(The app uses Node's built-in `node:sqlite` driver, which does not exist in older versions.)

---

## 2. Run it (development)

1. **Unzip** the archive somewhere simple, e.g. `C:\Projects\projectbox`
   (avoid OneDrive-synced folders and paths with unusual characters).
2. Open **PowerShell** in that folder:
   - Shift + right-click the folder → *Open PowerShell window here*, or
   - `cd C:\Projects\projectbox`
3. Install dependencies (one time, needs internet, ~1 minute):

   ```powershell
   npm install
   ```

4. Start frontend **and** backend together:

   ```powershell
   npm run dev
   ```

   You should see:

   ```
   Starting ProjectBox…
     Web app (open this)  →  http://localhost:3000
     API                  →  http://localhost:3001/api
   [projectbox] API ready      →  http://localhost:3001/api
   [projectbox] Database file  →  ...\server\data\projectbox.db
   ```

5. Open **Google Chrome** and go to:

   ### 👉 http://localhost:3000

That is the correct local URL for development. Stop both servers with `Ctrl + C` in that window.

> If PowerShell blocks npm with a script-execution error, run once:
> `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`

---

## 3. Demo accounts

Seeded automatically on first start.

| Role | Email | Password |
|---|---|---|
| Student | `aditi@student.in` | `Student@123` |
| Student | `rohan@student.in` | `Student@123` |
| Admin | `admin@projectbox.in` | `Admin@123` |

- Students register themselves at `/register`.
- Admin accounts **cannot** be created from the public site — the seeded admin is the only way in.
- Admin area: **http://localhost:3000/admin** (students are redirected to their own dashboard).

---

## 4. Production-style run (one server, one URL)

```powershell
npm run build
npm run server
```

Then open **http://localhost:3001** in Chrome.

- `npm run build` compiles the React app into `dist/`.
- `npm run server` starts Express, which serves both the API (`/api`) **and** the built app from `dist/`.
- Set `PORT` in `.env` (e.g. `PORT=8080`) if 3001 is busy; open that port instead.
- `npm start` is an alias for the same command.

Use this mode for a single-window demo or viva presentation — one terminal, one URL, no Vite.

---

## 5. Database: SQLite (no PostgreSQL or Prisma)

**Important:** this project does **not** use PostgreSQL or Prisma. It uses **SQLite via Node's
built-in `node:sqlite` module**, i.e. a single file on disk. That is deliberate:

- nothing to install or configure — no server, no user, no password, no connection string;
- the data survives restarts and travels with the folder;
- the whole dataset is one file you can back up by copying.

So the “configure PostgreSQL” step is simply: **skip it.** There is no `DATABASE_URL` to fill in.

### Where the database lives

```
server/data/projectbox.db        ← the database (created automatically)
server/data/projectbox.db-wal    ← SQLite write-ahead log (auto)
server/data/uploads/             ← product images uploaded from the admin panel
```

Both `server/data` and `uploads` are created on first run.

### Schema and “migrations”

The schema is in a normal SQL file you can open and read:

```
server/schema.sql
```

It is applied automatically every time the server boots using
`CREATE TABLE IF NOT EXISTS …`, so the first start creates all tables and later starts are no-ops.
That is the migration mechanism for this project:

- **Fresh install:** just `npm run dev` — tables + seed data are created.
- **Changed the schema:** add your new `CREATE TABLE IF NOT EXISTS` / `ALTER TABLE` statements to
  `server/schema.sql` (they run on the next start), or rebuild from scratch with `npm run db:reset`.
- **Clean slate:** `npm run db:reset` deletes the database file; the next start recreates and reseeds it.
  Add `-- --with-uploads` to also delete uploaded product images.

### Seed data

Seeding is automatic and idempotent (`server/seed/`):

- 9 categories and 48 real electronic products with INR daily/weekly rates and deposits;
- 4 demo students and 11 rentals covering every status (including overdue ones) so the admin
  dashboard has charts and activity on day one;
- the admin account.

It only runs when the tables are empty, so your own data is never overwritten.

### Backup / move data

Stop the server, then copy `server/data/projectbox.db` (and `server/data/uploads`). Restore by
copying them back. Delete them to start over.

> If you specifically need PostgreSQL for a college submission, that requires porting the data
> layer (`server/db.js` + the SQL in `server/routes/*`) to `pg` or Prisma — the SQL dialect differs
> (`AUTOINCREMENT` → `SERIAL/IDENTITY`, `datetime('now')` → `now()`, `?` → `$1`). The app as shipped
> is complete and working on SQLite; nothing is mocked.

---

## 6. Environment variables

Copy `.env.example` to `.env` **only if** you want to change defaults — the app runs fine without it.

| Variable | Default | Purpose |
|---|---|---|
| `API_PORT` | `3001` | Express API port in development |
| `WEB_PORT` | `3000` | Vite dev server port (the URL you open) |
| `PORT` | *(empty)* | Port for `npm run server`; falls back to `API_PORT` |
| `NODE_ENV` | `development` | `production` tightens the auth cookie |
| `JWT_SECRET` | *(auto)* | JWT signing secret; if empty, a random one is generated into `server/data/.jwt-secret` |

No passwords, API keys or connection strings are included in this project.

---

## 7. npm scripts

| Command | What it does |
|---|---|
| `npm run dev` | Starts API (3001) **and** Vite (3000) together → open http://localhost:3000 |
| `npm run build` | Builds the React app into `dist/` |
| `npm run server` | Starts Express in production mode (serves `dist/` + API) on `PORT`/`API_PORT` |
| `npm start` | Same as `npm run server` |
| `npm run db:reset` | Deletes the SQLite database so the next start reseeds it |

---

## 8. Project structure

```
projectbox/
├─ index.html                 # Vite HTML entry
├─ package.json
├─ vite.config.js             # dev server + /api and /uploads proxy
├─ tailwind.config.js / postcss.config.js
├─ .env.example
├─ public/
│  ├─ images/                 # hero + product/category photography
│  └─ favicon.svg
├─ server/                    # backend (Node + Express)
│  ├─ index.js                # app bootstrap, routes, static build serving
│  ├─ env.js                  # optional .env loading + Node version guard
│  ├─ config.js               # JWT secret handling
│  ├─ auth.js                 # JWT, cookies, requireAuth / requireAdmin
│  ├─ db.js                   # SQLite connection + query helpers + availability logic
│  ├─ schema.sql              # full database schema
│  ├─ serialize.js            # API response shapes
│  ├─ seed/                   # categories, 48 products, demo accounts & rentals
│  ├─ routes/                 # auth, catalog, rentals, payments, admin, admin-ops
│  └─ data/                   # created at runtime: projectbox.db + uploads/
├─ scripts/
│  ├─ dev.js                  # runs API + Vite together
│  └─ reset-db.js             # npm run db:reset
└─ src/                       # frontend (React)
   ├─ main.jsx / App.jsx      # routes and providers
   ├─ index.css               # Tailwind + design system
   ├─ lib/                    # api client, currency/date/pricing helpers
   ├─ context/                # auth, cart, toasts
   ├─ components/             # navbar, footer, product card, charts, rental card…
   └─ pages/                  # home, catalog, product, cart, checkout, dashboard,
                              # login, register, about, contact, FAQ, policies, admin/*
```

---

## 9. Pages and routes

| Route | What it is |
|---|---|
| `/` | Homepage: hero, categories, featured products, how it works, benefits, testimonials |
| `/electronics` | Catalog with search, category/price/availability filters, sorting, pagination |
| `/electronics/:slug` | Product details, specs, what's included, date-based availability + booking panel |
| `/cart` | Rental cart with dates, quantities, rental charges and refundable deposits |
| `/checkout` | Submit rental request (Cash on Pickup / UPI on Pickup — payment confirmed manually) |
| `/dashboard` | Student dashboard: overview, rentals, payments, profile |
| `/admin` | Admin: revenue/charts, rental workflow, products & stock, categories, students, payments |
| `/about`, `/contact`, `/faq` | Company pages; contact form is stored in the database |
| `/terms`, `/return-policy`, `/damage-policy` | Rental terms and policies |

Rental statuses: Pending Approval → Approved → Ready for Pickup → Rented → Return Requested →
Returned, plus Rejected and Cancelled.

---

## 10. Troubleshooting (Windows)

**`npm run dev` says “Dependencies are missing”** → run `npm install` in the project folder.

**“Node.js 22 or newer” message** → install the current LTS from nodejs.org, then reopen PowerShell.

**Port already in use (`EADDRINUSE`)** → something is on 3000/3001. Either close it, or set
`API_PORT=3011` and `WEB_PORT=3010` in `.env` and restart (`npm run dev`), then open
http://localhost:3010.

**Chrome shows “This site can’t be reached”** → the dev server is not running. Check the terminal
window is still open and shows `VITE … ready` and `API ready`.

**Login does nothing / API errors** → make sure you opened **port 3000** (dev), not 3001 in dev mode.
In dev, Vite proxies `/api` to 3001 automatically.

**Want a clean database** → stop the server, run `npm run db:reset`, start again.

**Windows SmartScreen / antivirus prompt when running npm** → allow Node.js; it is only starting a
local web server.

**Path with spaces or OneDrive** → if install behaves oddly, move the folder to `C:\Projects\projectbox`.

---

## 11. What is deliberately not included

- **No online payment gateway.** Payments are collected at pickup (cash/UPI) and confirmed manually
  by admin, as designed.
- **No Prisma / PostgreSQL** (see section 5).
- **No email service.** Contact messages and rental requests are stored in the database and shown in
  the admin dashboard / student dashboard.

Everything else — auth, availability, pricing, booking workflow, admin CRUD, image upload, search,
filters, charts — is functional.
