# Secure Connect & Communication Platform (Lab 4)

Simple Node.js + Express + JWT + bcrypt + Socket.IO + EventEmitter backend with JSON-file persistence (`data.json`) and a minimal browser chat page (`public/index.html`).

## Setup & Run

```bash
npm install
npm start
```

Server runs at `http://localhost:5000` (configured in `.env`).

## Project Structure

- `server.js` — Express app setup, middleware, routes, HTTP server, and Socket.IO initialization
- `db.js` — Simple JSON file store (`data.json`) for users and notes
- `events.js` — Node.js `EventEmitter` listeners for auth and note events
- `middleware/auth.js` — `verifyToken` (reads Bearer header or `token` cookie) and `allowRole` (RBAC)
- `routes/auth.js` — Signup, login, logout, profile, and `/api/auth/admin`
- `routes/notes.js` — Protected CRUD API for personal notes
- `routes/admin.js` — Admin-only `GET /api/admin/users`
- `chat.js` — JWT-authenticated Socket.IO room chat (`general` by default)
- `public/index.html` — Minimal browser UI to test signup, login, and real-time chat

## API Endpoints

| Method | Route | Access | Description |
|---|---|---|---|
| POST | `/api/auth/signup` | Public | Register user (optional `role`: `user` or `admin`) |
| POST | `/api/auth/login` | Public | Authenticate user, return JWT & set `httpOnly` cookie |
| POST | `/api/auth/logout` | Public | Clear `token` cookie |
| GET | `/api/auth/profile` | Logged in | Return decoded user payload |
| GET | `/api/auth/admin` | Admin only | Sample admin-only route |
| GET | `/api/admin/users` | Admin only | List all users (without passwords) |
| GET, POST | `/api/notes` | Logged in | List or create notes for logged-in user |
| GET, PUT, DELETE | `/api/notes/:id` | Owner only | Read, update, or delete own note |
