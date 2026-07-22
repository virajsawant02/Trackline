# TrackLine — FastAPI MCP Server

The tool-execution layer for **TrackLine**. Built with **FastAPI** and **FastMCP**, this service exposes order/shipment lookup tools over the Model Context Protocol so that Gemini (called from the Node.js backend) can invoke them directly during a conversation.

This service doesn't talk to Gemini or the frontend at all — it only exposes tools over MCP and calls out to shipment data sources to fulfill them.

---

## Architecture

```
Node.js/Express  ──── MCP SDK (StreamableHTTPClientTransport) ────►  FastAPI MCP Server
                                                                            │
                                                            ┌───────────────┴───────────────┐
                                                            ▼                                ▼
                                        gettracking.py → shipmentapi.vercel.app   shipment_service.py → localhost:7000
                                              (GET, live external API)             (POST, local shipment API)
```

**Flow of a request:**
1. Gemini (via the Node.js backend) decides a tool call is needed and sends a request to `/mcp`
2. FastMCP routes it to the matching tool function in `main.py`
3. The tool calls either `gettracking.py` or `shipment_service.py` depending on what was requested
4. The result is returned back through the MCP transport to Gemini, which uses it to compose its reply

---

## Tech Stack

- **FastAPI** — ASGI web framework, hosts the app and `/health`, `/` routes
- **FastMCP** — wraps tool functions and exposes them over MCP at `/mcp`
- **httpx** — async HTTP client used to call the shipment data sources
- **python-dotenv** — environment configuration
- **uvicorn** — ASGI server

> `requirements.txt` currently also lists `Django`, `mysqlclient`, and `sqlparse` — none of these are imported anywhere in this service. Likely leftover from a different project; safe to remove unless something not shown here depends on them. `fastmcp` itself, which *is* imported, is missing from `requirements.txt` and should be added.

---

## Project Structure

```
mcp-server/
├── app/
│   └── services/
│       ├── gettracking.py       # GET shipment lookup (external API)
│       └── shipment_service.py  # POST-based shipment lookups (local API)
├── tracking_tool.py              # Alternate tool registration (currently unused — see Known Issues)
├── main.py                        # FastAPI app, FastMCP tool definitions, mounting
├── requirements.txt
└── .env
```

---

## Installation

```bash
pip install -r requirements.txt
pip install fastmcp   # not currently listed in requirements.txt
```

## Environment Variables

`.env` is currently empty — none of the code shown reads from environment variables (both base URLs are hardcoded). If you want to make the shipment API base URLs configurable, something like this would remove the hardcoding in `gettracking.py` and `shipment_service.py`:

```env
SHIPMENT_API_URL=https://shipmentapi.vercel.app/api/shipments
LOCAL_SHIPMENT_API_URL=http://localhost:7000/api/shipments
```

## Start

```bash
uvicorn main:app --reload --port 8000
```

Runs on: `http://localhost:8000`
MCP endpoint mounted at: `http://localhost:8000/mcp`

---

## Endpoints

### `GET /`
```json
{ "message": "Order Tracking API" }
```

### `GET /health`
```json
{ "status": "ok" }
```

### `/mcp` (mounted FastMCP app)
Exposes the tools below over the Model Context Protocol — not called directly as REST endpoints, but invoked by an MCP client (Gemini, via the Node.js backend).

---

## MCP Tools

| Tool | Description | Backing call |
|---|---|---|
| `tracking(orderId)` | Returns raw tracking details | `GET shipmentapi.vercel.app/api/shipments/{orderId}` |
| `what_is_my_order_tool(orderId)` | Returns complete order details | `POST localhost:7000/api/shipments/whatIsMyOrder` |
| `get_order_status_tool(orderId)` | Returns current shipment status | `POST localhost:7000/api/shipments/getOrderStatus` |
| `who_send_me_order_tool(orderId)` | Returns courier/sender info | `POST localhost:7000/api/shipments/whoSendMeOrder` |
| `order_summary(orderId)` | Returns order summary | Hardcoded mock data — not connected to any real source |

---

## Error Handling

- `shipment_service.py` validates that `orderId` is non-empty, raising a `400` if missing
- Upstream HTTP errors from the shipment API are caught and re-raised as `HTTPException` with the upstream status code and error body
- Connection failures (upstream unreachable) return a `500` with the underlying error message
- `gettracking.py` does not currently catch errors — an unreachable or erroring upstream will raise an unhandled `httpx` exception

---

## Known Issues / Cleanup Notes

- **`fastmcp` missing from `requirements.txt`**, while `Django`, `mysqlclient`, and `sqlparse` are present but unused by this service.
- **`app = FastAPI(...)` is instantiated twice** in `main.py`; the second overwrites the first. Not currently harmful since routes/tools are registered on `mcp` and the second `app`, but worth simplifying to one instantiation.
- **`tracking_tool.py`'s `register_tools()` is dead code** — `main.py` registers its own `tracking` and `order_summary` tools independently instead of calling this function. Consider consolidating so tool definitions live in one place.
- **Two shipment data sources with different protocols**: `tracking` pulls from a live external API (GET), while the other three tools hit a local API (POST). Worth confirming both are meant to stay, since they represent different backends returning possibly inconsistent data shapes.
- **`order_summary` returns static mock data** regardless of the `orderId` passed in — not wired to a real data source yet.
- **No timeout/error handling in `gettracking.py`**, unlike `shipment_service.py`'s `_post` helper — an upstream failure there will surface as a raw unhandled exception rather than a clean HTTP error.