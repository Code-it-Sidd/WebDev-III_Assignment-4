# Secure Connect & Communication Platform (Lab 4)

Simple Node.js + Express + JWT + bcrypt + Socket.IO + EventEmitter backend with JSON-file persistence (`data.json`) and an interactive browser dashboard (`public/index.html`).

## Setup & Run

```bash
npm install
npm start
```

Server runs at `http://localhost:5000` (configured via `.env`).

## Essential Project Files

- `server.js` — Express app, HTTP server, `/api/health`, routes, and Socket.IO setup
- `db.js` — Lightweight JSON persistence (`data.json`) for users, notes, and chat messages
- `events.js` — Node.js `EventEmitter` recording recent domain events and broadcasting `platform:event`
- `middleware/auth.js` — `verifyToken` (reads Bearer header or `token` cookie) and `allowRole` (RBAC)
- `routes/auth.js` — Signup, login, logout, profile (`/profile`, `/me`), and `/api/auth/admin`
- `routes/notes.js` — Protected Notes CRUD (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`) with ownership checks
- `routes/admin.js` — Admin-only routes (`/users`, `/users/:id/role`, `/notes`, `/events`)
- `chat.js` — JWT-authenticated Socket.IO room chat with `roomHistory` and `general` auto-join
- `public/index.html` — Single-page test UI for Auth/RBAC, Notes CRUD, Socket.IO Chat, and live events

## API Endpoints

| Method | Route | Access | Description |
|---|---|---|---|
| GET | `/api/health` | Public | Server health check |
| POST | `/api/auth/signup` | Public | Register user (optional `role`: `user` or `admin`) |
| POST | `/api/auth/login` | Public | Authenticate user, return JWT & set `httpOnly` cookie |
| POST | `/api/auth/logout` | Public | Clear `token` cookie |
| GET | `/api/auth/profile` / `/api/auth/me` | Logged in | Return decoded user payload |
| GET | `/api/auth/admin` | Admin only | Sample admin-only route |
| GET, POST | `/api/notes` | Logged in | List or create own notes |
| GET, PUT, PATCH, DELETE | `/api/notes/:id` | Owner / Admin | Read, update, or delete note |
| GET | `/api/admin/users` | Admin only | List all users (without passwords) |
| PATCH | `/api/admin/users/:id/role` | Admin only | Update a user's role |
| GET | `/api/admin/notes` | Admin only | View all notes |
| GET | `/api/admin/events` | Admin only | View recent `EventEmitter` events |
