# TrackLine — Node.js Session & Orchestration Layer

The Express backend for **TrackLine**, sitting between the React/Vite frontend and the AI/tooling layer. It authenticates users, receives chat messages from the client, sends them to Google Gemini for reasoning, and lets Gemini call tools on the FastAPI MCP server directly (via the Model Context Protocol SDK) — for example to look up shipments through AfterShip.

Auth and chat are the two responsibilities of this service: everything under `/api/auth` is public, everything else under `/api` requires a valid JWT.

---

## Architecture

```
React/Vite Frontend
        │
        ▼
Node.js/Express  ──── auth (JWT / Google OAuth) ──── MongoDB
        │
        ▼
   Google Gemini (gemini-2.5-flash)
        │
        ▼  (MCP SDK — StreamableHTTPClientTransport)
FastAPI MCP Server  ───────►  AfterShip (shipment tracking)
```

**Flow of a request:**
1. User signs up / logs in (local email+password or Google OAuth) via `/api/auth/*` and receives a JWT
2. Frontend sends subsequent requests with `Authorization: Bearer <token>`
3. `requireAuth` middleware verifies the token before allowing access to `/api/chat`
4. `POST /api/chat` passes the message and per-session conversation history to Gemini
5. Gemini is given the MCP server's tools directly (via `mcpToTool(mcpClient)`) and can call them itself when it decides a lookup is needed
6. The final natural-language reply, plus updated conversation history, is returned to the frontend

---

## Tech Stack

- **Node.js / Express** — HTTP server & routing
- **MongoDB / Mongoose** — user storage
- **JWT (jsonwebtoken)** — session auth
- **bcryptjs** — password hashing
- **google-auth-library** — Google OAuth ID token verification
- **@google/genai** — Gemini SDK
- **@modelcontextprotocol/sdk** — connects Gemini's tool-calling directly to the FastAPI MCP server
- **dotenv** — environment configuration

---

## Project Structure

```
backend/
├── config/
│   ├── env.js               # Loads and exports all environment variables
│   └── db.js                 # MongoDB connection
├── controllers/
│   ├── auth.controller.js    # signup, login, googleLogin
│   └── chat.controller.js    # chat handling + in-memory conversation history
├── middleware/
│   └── auth.middleware.js    # requireAuth — verifies JWT
├── models/
│   └── user.model.js         # User schema (local + Google auth)
├── routes/
│   ├── auth.routes.js        # /api/auth/*
│   └── chat.routes.js        # /api/chat
├── services/
│   ├── gemini.services.js    # Gemini SDK + MCP client wiring
│   └── mcp.services.js       # (currently unused — see Known Issues)
├── sessionStore.js           # (currently unused — see Known Issues)
├── server.js                  # App entry point
├── .env
└── package.json
```

---

## Installation

```bash
npm install
```

## Environment Variables

Create a `.env` file in the project root (values below are placeholders — use your own):

```env
PORT=5000
FRONTEND_ORIGIN=http://localhost:5173
MCP_SERVER_URL=http://localhost:8000

MONGO_URI=mongodb://127.0.0.1:27017/tracklinedb

JWT_SECRET=your_jwt_signing_secret
GOOGLE_CLIENT_ID=your_google_oauth_client_id

GEMINI_API_KEY=your_gemini_api_key
```

| Variable           | Description                                         | Required |
|--------------------|------------------------------------------------------|----------|
| `PORT`             | Port the Express server runs on                       | No (default: 5000) |
| `FRONTEND_ORIGIN`  | Allowed CORS origin for the frontend                   | No (default: `http://localhost:5173`) |
| `MCP_SERVER_URL`   | Base URL of the FastAPI MCP server                     | Yes |
| `MONGO_URI`        | MongoDB connection string                              | Yes |
| `JWT_SECRET`       | Secret used to sign/verify JWTs                        | Yes |
| `GOOGLE_CLIENT_ID` | OAuth client ID for verifying Google sign-in            | Yes |
| `GEMINI_API_KEY`   | API key for Google Gemini                               | Yes |

> **Note:** `gemini.services.js` currently has the Gemini API key hardcoded rather than reading it from `.env`. Recommend switching it to `process.env.GEMINI_API_KEY` and adding the key to `config/env.js`.

## Start

```bash
npm run dev
```

Runs on: `http://localhost:5000`

---

## Responsibilities

- User signup, login, and Google OAuth sign-in
- Issues and verifies JWTs; protects chat routes behind `requireAuth`
- Connects to MongoDB for user persistence
- Maintains per-session conversation history for chat
- Sends prompts and history to Gemini
- Exposes the MCP server's tools to Gemini so it can call them (e.g. shipment tracking) as part of generating a response
- Returns the AI reply and updated history to the frontend

---

## API Reference

### `POST /api/auth/signup`

**Request Body**
```json
{
  "name": "Viraj Rane",
  "email": "viraj@example.com",
  "password": "yourpassword"
}
```

**Response** `201`
```json
{
  "token": "jwt_token_here",
  "user": { "id": "...", "name": "Viraj Rane", "email": "viraj@example.com" }
}
```

### `POST /api/auth/login`

**Request Body**
```json
{
  "email": "viraj@example.com",
  "password": "yourpassword"
}
```

**Response** `200`
```json
{
  "token": "jwt_token_here",
  "user": { "id": "...", "name": "Viraj Rane", "email": "viraj@example.com" }
}
```

### `POST /api/auth/google`

**Request Body**
```json
{
  "credential": "google_id_token_here"
}
```

**Response** `200`
```json
{
  "token": "jwt_token_here",
  "user": { "id": "...", "name": "Viraj Rane", "email": "viraj@example.com" }
}
```

### `POST /api/chat`

Requires `Authorization: Bearer <token>`.

**Request Body**
```json
{
  "message": "Track my order 12345",
  "sessionId": "session-abc-123"
}
```

**Response**
```json
{
  "success": true,
  "answer": "Your package has reached Mumbai.",
  "history": [
    { "role": "user", "content": "Track my order 12345" },
    { "role": "assistant", "content": "Your package has reached Mumbai." }
  ]
}
```

**Error Response**
```json
{
  "success": false,
  "message": "error details here"
}
```

### `GET /health`

```json
{ "status": "ok" }
```

---

## Known Issues / Cleanup Notes

- **`sessionStore.js` is unused.** `chat.controller.js` keeps its own in-memory `conversations` object keyed by `sessionId` instead of using the exported `getSession` / `appendMessage` helpers. Either wire it in or remove it to avoid confusion.
- **`mcp.services.js` is unused.** Gemini talks to the MCP server directly through `mcpToTool(mcpClient)` using the MCP SDK's `StreamableHTTPClientTransport`, so `sendToMcpServer` is currently dead code — decide if it's still needed as a fallback path.
- **Gemini API key is hardcoded** in `gemini.services.js` instead of pulled from `.env` — should be moved to `GEMINI_API_KEY` and read via `config/env.js`.
- **Conversation history is in-memory only** (both the unused `sessionStore.js` and the controller's `conversations` object) — it will reset on server restart. Fine for development; consider persisting to MongoDB alongside the user model for production.

---

## Local Development

- MongoDB must be running and reachable at `MONGO_URI` before starting the server, or `connectDB()` will exit the process.
- The FastAPI MCP server must be running at `MCP_SERVER_URL` (and its `/mcp` endpoint reachable) before starting this service — `gemini.services.js` connects to it on startup via `mcpClient.connect(transport)`, so the app will fail to boot cleanly if it's unreachable.
- CORS is restricted to `FRONTEND_ORIGIN` — update this if your frontend runs elsewhere.