# TrackLine : MCP Based Order tracking System

**TrackLine** is a conversational order-tracking assistant. A user signs in, asks a question in plain language ("where's my order?"), and an AI layer reasons about the request, calls out to shipment-tracking tools as needed, and replies in natural language — instead of the user hunting through a tracking dashboard.

The project is split into three independently run services:

| Service | Tech | Role |
|---|---|---|
| **Frontend** | React + Vite | Landing page, auth UI, chat interface |
| **Backend** | Node.js + Express + MongoDB | Auth (JWT + Google OAuth), session/chat orchestration, talks to Gemini |
| **MCP Server** | FastAPI + FastMCP | Exposes shipment-lookup tools over MCP for Gemini to call |

Each has its own README with full setup details:
- [`frontend/README.md`](./frontend/README.md)
- [`backend/README.md`](./backend/README.md)
- [`mcp-server/README.md`](./mcp-server/README.md)

---

## Architecture

```
┌─────────────────┐      REST (JWT auth)      ┌──────────────────────┐
│  React Frontend  │ ─────────────────────────► │  Node.js/Express      │
│  (Vite, :5173)    │ ◄───────────────────────── │  Backend (:5000)       │
└─────────────────┘                            └──────────┬────────────┘
                                                             │
                                          ┌──────────────────┼───────────────────┐
                                          ▼                                       ▼
                                  MongoDB (users)                     Google Gemini (gemini-2.5-flash)
                                                                                │
                                                              MCP SDK (StreamableHTTPClientTransport)
                                                                                │
                                                                                ▼
                                                                  FastAPI MCP Server (:8000)
                                                                                │
                                                              ┌─────────────────┴─────────────────┐
                                                              ▼                                     ▼
                                                shipmentapi.vercel.app                  localhost:7000 shipment API
                                                  (GET, live external)                    (POST, local)
```

**End-to-end flow:**
1. User signs up / logs in from the frontend (email+password or Google) → backend issues a JWT
2. User sends a chat message from `/chat` → frontend calls `POST /api/chat` on the backend with the JWT
3. Backend's `chatController` maintains per-session conversation history and forwards the message + history to Gemini
4. Gemini has direct tool access to the FastAPI MCP server (via the MCP SDK) and calls tools like `tracking`, `get_order_status_tool`, etc. as needed
5. The MCP server calls out to one of two shipment data sources depending on the tool
6. Gemini composes a final natural-language reply, which flows back through the backend to the frontend chat window

---

## Running the Full Stack Locally

You'll need three terminals (plus MongoDB running locally or a `MONGO_URI` pointing at a hosted instance).

**1. MCP Server**
```bash
cd mcp-server
pip install -r requirements.txt
pip install fastmcp
uvicorn main:app --reload --port 8000
```

**2. Backend**
```bash
cd backend
npm install
npm run dev
```

**3. Frontend**
```bash
cd frontend
npm install
npm run dev
```

Then open `http://localhost:5173`.

Start order matters somewhat: the backend's `gemini.services.js` connects to the MCP server on startup, so the MCP server should be running before the backend starts, or the backend process may fail to boot cleanly.

---

## Environment Variables Summary

Each service has its own `.env` — see the individual READMEs for full details. At a glance:

**Frontend**
```env
VITE_GOOGLE_CLIENT_ID=
VITE_BACKEND_URL=http://localhost:5000
```

**Backend**
```env
PORT=5000
FRONTEND_ORIGIN=http://localhost:5173
MCP_SERVER_URL=http://localhost:8000
MONGO_URI=
JWT_SECRET=
GOOGLE_CLIENT_ID=
GEMINI_API_KEY=
```

**MCP Server**
```env
# currently unused by the code — both shipment API base URLs are hardcoded
```

---

## Project-Wide Notes

These are called out in more detail in each service's own README, but flagging them here since they span the stack:

- **Gemini API key is hardcoded** in the backend's `gemini.services.js` rather than read from `.env` — should move to `GEMINI_API_KEY`.
- **Two disconnected shipment data sources** on the MCP server: one live external API (GET), one local API (POST) for three other lookups, plus one hardcoded mock tool (`order_summary`). Worth deciding whether this is the intended end state before going further.
- **Conversation history is in-memory only** on the backend (and the `sessionStore.js` helper meant for this is currently unused) — history resets on backend restart.
- **JWT is stored in `localStorage`** on the frontend — fine for development, worth reconsidering for production given XSS exposure.

---

## Repo Structure

```
trackline/
├── frontend/       # React + Vite client
├── backend/        # Express API + auth + Gemini orchestration
└── mcp-server/      # FastAPI + FastMCP tool server
```
