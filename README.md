# Task Manager API

A REST API for managing tasks, built with **Node.js, Express, TypeScript, Sequelize and PostgreSQL**.

Users can register and log in with JSON Web Tokens (JWT), create tasks and assign them to other users, and then view, update and delete them. Admins can list all users and all tasks. The task list supports filtering and pagination and is cached in memory with `node-cache`.

---

## Requirements

Install these before you start:

- [Node.js](https://nodejs.org/) version 18 or newer (`node -v` to check)
- [PostgreSQL](https://www.postgresql.org/download/) version 13 or newer
- [Git](https://git-scm.com/)
- An API client for testing, such as [Postman](https://www.postman.com/), Thunder Client (a VS Code extension) or `curl`

---

## Setup

### 1. Clone the repository

```bash
git clone https://github.com/Sammycode332/nithub--backend-class.git
cd nithub--backend-class
```

### 2. Install dependencies

```bash
npm install
```

### 3. Create the database

Open `psql`, or a GUI such as pgAdmin, and create an empty database:

```sql
CREATE DATABASE task_manager;
```

You can use any name. You'll put it in `.env` in the next step.

### 4. Create your `.env` file

Copy the example file:

```bash
# macOS / Linux / Git Bash
cp .env.example .env

# Windows PowerShell
Copy-Item .env.example .env
```

Then fill in the values:

```env
# Server
PORT=5000

# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=task_manager
DB_USER=postgres
DB_PASSWORD=your_postgres_password
DB_DIALECT=postgres

# Auth
JWT_SECRET=put_a_long_random_string_here
JWT_EXPIRES_IN=1h

# First admin account (created by: npm run seed)
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=choose_a_strong_password
```

| Variable | What it does |
| --- | --- |
| `PORT` | The port the server listens on. Defaults to `5000`. |
| `DB_*` | Your PostgreSQL connection details. |
| `JWT_SECRET` | Used to sign login tokens. **Required**: the server won't start without it. |
| `JWT_EXPIRES_IN` | How long a login token stays valid, for example `1h` or `7d`. |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | The first admin account, created by the seed command. |

To generate a random `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

> Never commit `.env`. It's already listed in `.gitignore`.

### 5. Create the tables

```bash
npm run migrate
```

This creates the `users` and `tasks` tables. To check which migrations have run:

```bash
npm run migrate:status
```

### 6. Create the admin user

```bash
npm run seed
```

This creates an admin account using `ADMIN_EMAIL` and `ADMIN_PASSWORD` from your `.env`.

### 7. Start the server

```bash
npm run dev
```

You should see:

```
Db Connected Successfully
Server is running on 5000
```

`npm run dev` restarts the server automatically when you save a file.

---

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start in development mode and reload on changes |
| `npm run build` | Compile TypeScript into `dist/` |
| `npm start` | Run the compiled build (run `npm run build` first) |
| `npm run migrate` | Run all pending migrations |
| `npm run migrate:status` | Show which migrations have run |
| `npm run migrate:undo` | Undo the last migration |
| `npm run migrate:undo:all` | Undo every migration (this drops the tables) |
| `npm run migration:create <name>` | Create a new migration file |
| `npm run seed` | Run all seeders, which create the admin user |
| `npm run seed:create <name>` | Create a new seeder file |

---

## Project structure

```
.
├── migrations/          # Database table definitions (sequelize-cli)
├── seeders/             # Starting data, such as the admin user
├── src/
│   ├── config/
│   │   ├── cache.ts     # node-cache instance and helpers
│   │   ├── config.cjs   # Database config used by sequelize-cli
│   │   ├── db.ts        # Sequelize connection used by the app
│   │   └── env.ts       # Reads and checks environment variables
│   ├── controllers/
│   │   └── task.ts      # Task route logic (create, read, update, delete)
│   ├── middlewares/
│   │   └── authentication.ts  # isAuthorized (JWT) and isAdmin
│   ├── models/          # Sequelize models (User, Task, ...)
│   ├── Routes/          # Express routers (auth, task, admin, ...)
│   ├── types/           # TypeScript type extensions (req.user)
│   └── index.ts         # App entry point
├── .env.example         # Template for your .env
├── .sequelizerc         # Tells sequelize-cli where things are
├── package.json
└── tsconfig.json
```

---

## Authentication

Most routes need a login token. To get one:

1. Register with `POST /auth/register`, or log in with `POST /auth/login`.
2. Copy the `token` from the response.
3. Send it in the `Authorization` header of later requests:

```
Authorization: Bearer <your token>
```

If the token is missing or invalid, you get **401**. A normal user calling an admin route gets **403**.

> A user's role is stored inside the token when it's created. If you change a user's role in the database, log in again to get a new token.

---

## API reference

Base URL: `http://localhost:5000`

### Auth

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| POST | `/auth/register` | No | Create an account |
| POST | `/auth/login` | No | Log in and get a token |
| GET | `/auth/me` | Yes | Get the logged-in user |

**Register:** `POST /auth/register`

```json
{
  "firstName": "Sam",
  "lastName": "Doe",
  "email": "sam@test.com",
  "password": "password123"
}
```

The password must be at least 6 characters. The response includes a `token` and the new `user`.

**Log in:** `POST /auth/login`

```json
{
  "email": "sam@test.com",
  "password": "password123"
}
```

### Tasks

All task routes need a token.

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/task/create` | Create a task. You become the assigner. |
| GET | `/task` | List tasks you created or were assigned |
| GET | `/task/:id` | Get one of your tasks |
| PATCH | `/task/:id` | Update one of your tasks |
| DELETE | `/task/:id` | Delete a task. Only its creator can do this. |

**Task fields**

| Field | Type | Allowed values |
| --- | --- | --- |
| `title` | string | Required |
| `description` | string | Optional |
| `dueDate` | date | Required, for example `"2026-12-20"` |
| `priority` | string | `High`, `Medium`, `low` |
| `status` | string | `pending` (default), `in-progress`, `completed`, `cancelled` |
| `assigneeId` | number | The id of an existing user |

**Create a task:** `POST /task/create`

```json
{
  "title": "Finish task API",
  "description": "Complete the endpoints",
  "dueDate": "2026-12-20",
  "priority": "High",
  "assigneeId": 2
}
```

**List your tasks:** `GET /task`

Optional query parameters:

| Parameter | Default | Description |
| --- | --- | --- |
| `priority` | none | Show only tasks with this priority |
| `page` | `1` | Page number |
| `limit` | `10` | Tasks per page (1 to 100) |

For example, `GET /task?priority=High&page=1&limit=5` returns:

```json
{
  "source": "database",
  "page": 1,
  "limit": 5,
  "total": 12,
  "totalPages": 3,
  "tasks": [ ... ]
}
```

`source` is `"cache"` when the result came from the in-memory cache. See [Caching](#caching).

**Update a task:** `PATCH /task/:id`

Send only the fields you want to change:

```json
{
  "status": "in-progress",
  "priority": "Medium"
}
```

Both the creator and the assignee can update a task.

### Admin

These routes need a token for a user with the `admin` role.

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/admin` | Check that you have admin access |
| GET | `/admin/users` | List all users (passwords are never returned) |
| GET | `/admin/tasks` | List every task in the system |

### Status codes

| Code | Meaning |
| --- | --- |
| 200 | Success |
| 201 | Created |
| 400 | Invalid or missing data in the request |
| 401 | Not logged in, or the token is invalid or expired |
| 403 | Logged in, but not allowed (for example, a non-admin calling an admin route) |
| 404 | Not found, or you don't have access to it |
| 409 | Conflict (for example, the email is already registered) |
| 500 | Server error. Check the terminal for details. |

---

## Caching

`GET /task` results are cached in memory for **60 seconds** using [node-cache](https://www.npmjs.com/package/node-cache), so repeated requests don't query the database.

- Each user and filter combination is stored under its own key, such as `tasks:5:High:1:10`.
- When a task is created, updated or deleted, the cached lists of everyone involved (the assigner and the assignee) are cleared, so nobody sees old data.
- The cache lives in the server's memory, so it's emptied whenever the server restarts.

The cache setup is in `src/config/cache.ts`.

---

## Quick test walkthrough

1. Register two users, `sam@test.com` and `jane@test.com`, with `POST /auth/register`. Note Jane's `id`.
2. Copy Sam's `token`.
3. As Sam, send `POST /task/create` with `"assigneeId"` set to Jane's id. You should get **201**.
4. As Sam, send `GET /task`. The response says `"source": "database"`.
5. Send `GET /task` again. This time it says `"source": "cache"`.
6. Log in as Jane and send `GET /task`. She sees the task too.
7. As Jane, send `PATCH /task/<id>` with `{ "status": "completed" }`.
8. As Sam, send `DELETE /task/<id>`. You should get **200**.

---

## Troubleshooting

**`Missing environment variable JWT_SECRET`**
You don't have a `.env` file, or `JWT_SECRET` is empty in it. See [step 4](#4-create-your-env-file).

**`There is an error connecting to the database`**
- Check that PostgreSQL is running.
- Check the `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` and `DB_NAME` values in `.env`.
- Check that the database exists (see [step 3](#3-create-the-database)).

**`relation "users" does not exist`**
The tables haven't been created. Run `npm run migrate`.

**`Set ADMIN_EMAIL and ADMIN_PASSWORD in .env before running the seed`**
Add both values to `.env`, then run `npm run seed` again.

**`Request body is not valid JSON`**
In your API client, set the body type to **raw → JSON** and check for missing quotes or trailing commas.

**`EADDRINUSE: address already in use`**
Another program is using the port. Stop it, or change `PORT` in `.env`.

---

## Tech stack

- **Express 5**: HTTP server and routing
- **TypeScript**: type safety (run with `tsx` in development)
- **Sequelize 6** and **PostgreSQL**: database access (ORM)
- **sequelize-cli**: migrations and seeders
- **jsonwebtoken**: JWT login tokens
- **bcryptjs**: password hashing
- **node-cache**: in-memory caching
- **dotenv**: loads environment variables from `.env`
