<div align="center">

# 📦 ProjectBox

### Rent the tech you need. Pay only for the time you use it.

A full-stack electronics rental platform for students, with product discovery, date-based availability, rental requests, student accounts, and an admin dashboard.\n\n[🌐 Open the live ProjectBox site](https://projectbox-avi.onrender.com)

[![React](https://img.shields.io/badge/React-Frontend-61DAFB?style=for-the-badge&logo=react&logoColor=20232A)](#tech-stack)
[![Node.js](https://img.shields.io/badge/Node.js-Backend-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](#tech-stack)
[![SQLite](https://img.shields.io/badge/SQLite-Database-003B57?style=for-the-badge&logo=sqlite&logoColor=white)](#tech-stack)
[![License](https://img.shields.io/badge/Status-Student_Project-blue?style=for-the-badge)](#about)

<br />

[🌐 Live Website](https://projectbox-avi.onrender.com) · [✨ Features](#features) · [🚀 Quick Start](#quick-start) · [🧭 App Tour](#app-tour) · [🛠️ Tech Stack](#tech-stack) · [👤 Credits](#credits)

</div>

---

## About

ProjectBox helps students browse electronics, check rental availability for selected dates, and submit rental requests. Administrators can manage inventory, categories, students, payments, and the rental workflow.

The frontend is built with React, Vite, and Tailwind CSS. The backend uses Node.js and Express, with SQLite for local data storage.

## Features

| 🛍️ Discover | 📅 Rent | 🧑‍🎓 Student space | 🛠️ Admin tools |
| --- | --- | --- | --- |
| Searchable electronics catalog | Date-based availability and pricing | Account and rental dashboard | Products, stock, and categories |
| Category and price filters | Cart with rental charges and deposits | Rental and payment history | Rental workflow management |
| Product details and specifications | Pickup payment options (cash or UPI) | Profile management | Student and payment management |
| Sorting and pagination | Rental request tracking |  | Dashboard charts |

## Quick Start

### Requirements

- Windows 11 (instructions below are for Windows)
- Node.js 22 or newer
- npm (included with Node.js)
- Google Chrome or another modern browser

### Run in development

1. Clone or download this repository and open a terminal in the project folder.
2. Install dependencies:

   ```powershell
   npm install
   ```

3. Start the frontend and API:

   ```powershell
   npm run dev
   ```

4. Open **http://localhost:3000**.

The API runs at **http://localhost:3001/api**. Stop the servers with `Ctrl + C`.

> The app uses Node.js' built-in `node:sqlite` module, which requires Node.js 22 or newer. No separate database server or credentials are needed.

## Demo Accounts

Seeded accounts are available after the first start:

| Role | Email | Password |
| --- | --- | --- |
| Student | `aditi@student.in` | `Student@123` |
| Student | `rohan@student.in` | `Student@123` |
| Admin | `admin@projectbox.in` | `Admin@123` |

These are local demo accounts for trying the app. Students can also register through the site. Admin accounts are seeded and cannot be created through public registration.

## App Tour

| Page | What you can do |
| --- | --- |
| `/` | Explore featured products, categories, and how rentals work |
| `/electronics` | Search, filter, sort, and browse the catalog |
| `/electronics/:slug` | Review product details and check availability |
| `/cart` | Review rental dates, quantities, charges, and deposits |
| `/checkout` | Submit a rental request |
| `/dashboard` | View student rentals, payments, and profile |
| `/admin` | Manage inventory, rentals, students, and payments |
| `/about`, `/contact`, `/faq` | Read project and support information |
| `/terms`, `/return-policy`, `/damage-policy` | Review rental policies |

## Rental Flow

```text
Browse catalog → Choose product and dates → Add to cart → Submit request
      → Admin review → Pickup → Return request → Return complete
```

Payment is collected at pickup by cash or UPI and confirmed manually by an administrator. There is no online payment gateway.

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, Vite, Tailwind CSS |
| Backend | Node.js, Express |
| Database | SQLite using Node's built-in `node:sqlite` |
| Authentication | JWT-based authentication with cookies |
| Development | npm scripts, Vite |

## More Setup & Reference

<details>
<summary><strong>Production-style run</strong></summary>

Build the frontend and start the Express server:

```powershell
npm run build
npm run server
```

Open **http://localhost:3001**. Express serves the built frontend and API from one server. Set `PORT` in `.env` to choose another port. `npm start` is an alias for `npm run server`.

</details>

<details>
<summary><strong>Database, seed data, and reset</strong></summary>

SQLite is stored in `server/data/projectbox.db` and is created automatically. The schema is in `server/schema.sql`. Seed data is added when tables are empty and includes categories, products, demo students, rentals, and the admin account.

To reset the local database:

```powershell
npm run db:reset
```

The next server start recreates and seeds the database. To also remove uploaded images, run:

```powershell
npm run db:reset -- --with-uploads
```

To back up data, stop the server and copy `server/data/projectbox.db` and `server/data/uploads/`.

</details>

<details>
<summary><strong>Environment variables</strong></summary>

Copy `.env.example` to `.env` if you want to change defaults. The app runs without a custom `.env` file.

| Variable | Default | Purpose |
| --- | --- | --- |
| `API_PORT` | `3001` | Express API port in development |
| `WEB_PORT` | `3000` | Vite development server port |
| `PORT` | Empty | Production-style server port; falls back to `API_PORT` |
| `NODE_ENV` | `development` | Set to `production` for production cookie settings |
| `JWT_SECRET` | Generated automatically | JWT signing secret |

</details>

<details>
<summary><strong>Available npm commands</strong></summary>

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the API and Vite development server |
| `npm run build` | Build the frontend into `dist/` |
| `npm run server` | Start Express and serve the built frontend |
| `npm start` | Alias for `npm run server` |
| `npm run db:reset` | Reset the local SQLite database |

</details>

<details>
<summary><strong>Project structure</strong></summary>

```text
project-box-project/
├── public/          # Static assets
├── scripts/         # Development and database utilities
├── server/
│   ├── routes/      # API routes
│   ├── seed/        # Demo data
│   ├── schema.sql   # Database schema
│   └── index.js     # Express app
└── src/
    ├── components/  # Reusable UI
    ├── context/     # App state
    ├── pages/       # Application pages
    └── lib/          # API and helper utilities
```

</details>

<details>
<summary><strong>Troubleshooting</strong></summary>

- **Dependencies missing:** run `npm install` in the project directory.
- **Node version error:** install Node.js 22 or newer, then reopen the terminal.
- **Port already in use:** change `API_PORT` and `WEB_PORT` in `.env`, then restart.
- **Site cannot be reached:** make sure `npm run dev` is still running and open port 3000.
- **API or login errors in development:** use port 3000 for the app; Vite proxies API requests to port 3001.

</details>

## Credits

Created and maintained by **Avi**.

[![GitHub](https://img.shields.io/badge/GitHub-sononeavi04-181717?style=flat-square&logo=github)](https://github.com/sononeavi04)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-avisonone11-0A66C2?style=flat-square&logo=linkedin)](https://www.linkedin.com/in/avisonone11)

---

<div align="center">

If you find the project interesting, feel free to explore the code and leave feedback.

**Built as a hands-on full-stack project.**

</div>
