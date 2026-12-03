# Gifticket API — Raffle backend service

> REST API powering Gifticket: authentication, raffle management, and ticket data.

Gifticket API is the server-side service behind the [Gifticket](https://gifticket.rodneymarin.com/) web application. It exposes a REST API for user authentication and the raffle CRUD consumed by the [frontend](https://github.com/rodneymarin/gifticket-frontend), backed by MongoDB and deployed on Vercel.

---

## Features

**Authentication**
Full auth flow with dual JWT strategy: short-lived access tokens and rotating refresh tokens, stored in cookies. Passwords are hashed with bcrypt.

**Raffle management**
Complete CRUD over raffles, scoped per authenticated user, with a summary endpoint for the dashboard's "quick glance" view.

**Request validation**
All request bodies are validated with Zod schemas before reaching the controllers.

**Layered architecture**
Routes → middlewares (DB connection, auth, validation) → controllers → services → models, keeping business logic separate from transport concerns.

---

## Tech stack

| Layer | Technology |
|---|---|
| Runtime | Node.js · [Express](https://expressjs.com) 5 · TypeScript (ESM) |
| Database | [MongoDB](https://www.mongodb.com) (native driver v7) |
| Auth | [jsonwebtoken](https://github.com/auth0/node-jsonwebtoken) (access + refresh tokens) · [bcryptjs](https://github.com/dcodeIO/bcrypt.js) |
| Validation | [Zod](https://zod.dev) |
| Middleware | cookie-parser · cors · dotenv |
| Deploy | [Vercel](https://vercel.com) (serverless functions + CORS headers) |

---

## API reference

Base path `/` — all raffle routes require an authenticated session.

### Auth — `/auth`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Create a user account |
| POST | `/auth/login` | Log in and issue access/refresh tokens |
| POST | `/auth/logout` | Invalidate the current session |
| POST | `/auth/refresh-token` | Rotate the refresh token |
| POST | `/auth/validate-token` | Validate the current token |
| GET | `/auth/me` | Get the authenticated user's info |

### Raffles — `/rifas` (authenticated)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/rifas` | Summary of all raffles for the current user (dashboard) |
| GET | `/rifas/:id` | Get a single raffle |
| POST | `/rifas/create` | Create a raffle |
| PATCH | `/rifas/:id` | Update a raffle |
| DELETE | `/rifas/:id` | Delete a raffle |

---

## Project structure

```
gifticket-backend/
├── src/
│   ├── config/          # MongoDB connection & JWT configuration
│   ├── controllers/     # Request handlers (auth, raffles)
│   ├── middlewares/     # DB connection, authentication, validation
│   ├── models/          # MongoDB collections: user, raffle, ticket
│   ├── routes/          # Route definitions: /auth, /rifas
│   ├── services/        # Business logic
│   ├── utils/           # Shared response helpers
│   ├── validations/     # Zod request schemas
│   └── index.ts         # App entry point
├── vercel.json          # Vercel deployment & CORS headers
└── tsconfig.json
```

---

## Getting started

> **Requirements:** Node.js 20+

```bash
npm install
npm run dev
```

The server starts on port `5001` by default (override with `PORT`).

### Environment variables

Copy `.env.example` to `.env.local` at the root and fill in your values (see `.env.example` for the full list):

```env
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/GifTickets
JWT_KEY=your-access-token-secret
JWT_EXPIRATION=15m
JWT_REFRESH_KEY=your-refresh-token-secret
JWT_REFRESH_EXPIRATION=7d
PORT=5001
```

The database name is read from `MONGODB_URI` (`GifTickets` in the example); set `MONGODB_DB_NAME` only if you need to override it. `.env.local` is git-ignored — in Vercel, define the same variables in the project settings. The API needs a reachable MongoDB cluster and its own JWT secrets for access and refresh tokens. Images are hosted by the frontend in Vercel Blob, so no storage configuration is needed here.

---

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server with hot reload (nodemon + tsx) |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Serve the production build (`node dist/index.js`) |

---

## Frontend integration

The Gifticket frontend consumes this API through typed fetch wrappers (`lib/cliente-fetch.ts` for client-side, `lib/server-fetch.ts` for server-side) and points to it via the `NEXT_PUBLIC_API_URL` environment variable.

---

## License

All rights reserved. Built by [Rodney Marin](https://rodneymarin.com).
