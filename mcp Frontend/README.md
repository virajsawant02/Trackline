# TrackLine — Frontend

The React/Vite client for **TrackLine**, a chat assistant for order tracking. Handles landing/marketing content, authentication (email+password and Google OAuth), and the chat interface itself, talking to the Node.js/Express backend over a small REST wrapper.

---

## Tech Stack

- **React 18** with **Vite**
- **react-router-dom** — routing (`/`, `/login`, `/chat`)
- **@react-oauth/google** — Google Sign-In button + credential flow
- **Google Fonts** — Space Grotesk (display), Inter (body), JetBrains Mono (labels/mono UI)
- Plain CSS per-component (no CSS framework)

---

## Project Structure

```
frontend/
├── index.html
├── src/
│   ├── main.jsx                 # App entry — wraps App in GoogleOAuthProvider + BrowserRouter
│   ├── App.jsx                   # Route definitions
│   ├── App.css
│   ├── index.css                 # Global design tokens (CSS variables) + resets
│   ├── components/
│   │   ├── Navbar.jsx / .css
│   │   ├── Footer.jsx / .css
│   │   └── ProtectedRoute.jsx    # Redirects to /login if not authenticated
│   ├── pages/
│   │   ├── LandingPage.jsx / .css
│   │   ├── LoginPage.jsx / .css
│   │   └── ChatbotPage.jsx / .css
│   └── utils/
│       ├── api.js                # apiFetch — fetch wrapper with auth header + error handling
│       └── auth.js               # Token/user persistence (localStorage) + auth state helpers
└── .env
```

---

## Installation

```bash
npm install
```

## Environment Variables

Create a `.env` file in the project root:

```env
VITE_GOOGLE_CLIENT_ID=your_google_oauth_client_id
VITE_BACKEND_URL=http://localhost:5000
```

| Variable                | Description                                      | Required |
|--------------------------|---------------------------------------------------|----------|
| `VITE_GOOGLE_CLIENT_ID`  | OAuth client ID passed to `GoogleOAuthProvider`      | Yes      |
| `VITE_BACKEND_URL`       | Base URL of the Express backend                       | No (default: `http://localhost:5000`) |

> Since Vite inlines `VITE_`-prefixed variables into the client bundle, only non-secret values belong here. A Google OAuth **client ID** is meant to be public, so this is fine — just never put an API secret or key behind a `VITE_` variable.

## Start

```bash
npm run dev
```

Default Vite dev server: `http://localhost:5173`

---

## Routing

| Path | Component | Access |
|---|---|---|
| `/` | `LandingPage` | Public |
| `/login` | `LoginPage` | Public |
| `/chat` | `ChatbotPage` | Protected — redirects to `/login` if not authenticated |

`ProtectedRoute` checks `isAuthenticated()` (i.e. whether a token exists in `localStorage`) before rendering its children.

---

## Auth Flow

- **Email/password**: `LoginPage` posts to `POST /api/auth/signup` or `POST /api/auth/login` on the backend, toggled by an `isSignup` state flag in the same form.
- **Google Sign-In**: the `<GoogleLogin>` button returns a credential, which is posted to `POST /api/auth/google`.
- On success, `saveAuth(token, user)` stores the JWT and user object in `localStorage` under `trackline_token` / `trackline_user`, then navigates to `/chat`.
- `Navbar` reads `isAuthenticated()` / `getUser()` to conditionally show "Welcome, {name}" + "Open Assistant" / "Sign Out", or a "Sign In" link.

---

## Chat Flow

- `ChatbotPage` generates (or reuses) a per-browser-session ID via `sessionStorage` (`trackline_session_id`), separate from login auth — this is the conversation/session ID sent to the backend's `/api/chat`, not a login session.
- Each message is POSTed to `/api/chat` with `{ message, sessionId }`; the JWT is attached automatically by `apiFetch`.
- `extractReply()` looks for `reply`, `message`, `response`, or `answer` on the response body (in that order) — this defensively supports slightly different backend response shapes without breaking the UI.
- A typing indicator shows while awaiting a response; network/auth failures show an inline error banner rather than failing silently.

---

## Known Issues / Cleanup Notes

- `Navbar.css` includes styling for a `.navbar__links` section that isn't rendered anywhere in `Navbar.jsx` — either finish wiring up nav links or remove the unused CSS.
- `Footer.jsx` has a typo: "Trackline The Order Traccking Assistant."
- JWT and user object are stored in `localStorage`, which is readable by any script running on the page. Acceptable for early development; if this becomes a production concern, an httpOnly cookie-based session would be more resistant to XSS-based token theft.
- The landing page's "Current status: In transit — Pune Hub" panel is static demo content, not wired to real data — fine for marketing purposes, just noting it's not live.