# Syren

Real-time security dispatch for small retail and site operations.

Syren connects **clients** (site dashboard), **guards** (check-in / field view), and **admins** (assistance queue) over a React frontend, Express API, Firebase Authentication, MongoDB, and Socket.IO.

This repository is an **MVP in progress**: core UI, API surfaces, and frontend route protection exist; AI analysis and automation webhooks are not shipped yet.

## What works today

| Area | Status |
| --- | --- |
| Client dashboard shell | Status, camera stills preview, incident log UI, map card |
| Auth pages | Login (client/admin/guard), register, forgot/reset password, role select |
| Route protection | `AuthProvider` + `ProtectedRoute` / `GuestRoute`; role-aware redirects |
| Guard flows | Dashboard, check-in / check-out pages, map card |
| Admin | Assistance request list and detail views (API also requires admin claim) |
| API | Password reset email flow, assistance routes, admin routes, guard shift routes |
| Realtime | Socket.IO server with optional Firebase token on handshake; site rooms |
| Data | Mongoose models for users and guard check-ins; Mongo connects when `MONGO_URI` is set |

## Roles & access

Frontend roles are derived from Firebase **custom claims**:

| Claim | Effect |
| --- | --- |
| `admin: true` or `role: "admin"` | Admin home `/admin/requests`; may open guard routes |
| `role: "guard"` | Guard home `/guard/dashboard` |
| none / `role: "client"` | Client home `/` (default for new sign-ups) |

Set an admin claim:

```bash
npm run set-admin -- <firebase-uid>
```

For guards, set a custom claim such as `{ "role": "guard" }` in the Firebase console or via Admin SDK. Users must refresh their ID token (sign out/in or `getIdToken(true)`) after claims change.

Protected UI areas:

- **Client:** `/`, `/request-assistance` (client or admin)
- **Guard:** `/guard/*` (guard or admin)
- **Admin:** `/admin/*` (admin only)
- **Any signed-in user:** `/settings`

Unauthenticated visits redirect to the matching login form. Wrong-role visits redirect to that user’s home.

## Not in this repo (roadmap)

- Python behavior / AI analyzer
- n8n (or other) automation webhooks as a first-class integration
- Production deployment config (beyond local dev)
- Automated claim assignment on register (still manual / admin script)

Do not describe those as shipped features until they land in code.

## Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite, Tailwind CSS v4, React Router, Leaflet |
| Backend | Node.js, Express 5, Socket.IO |
| Auth | Firebase Auth (client) + Firebase Admin (server) |
| Database | MongoDB via Mongoose |
| Email | Nodemailer (password reset / notifications) |

## Quick start

### Prerequisites

- Node.js 20+
- MongoDB (local or Atlas)
- Firebase project (Auth enabled)

### Setup

```bash
git clone https://github.com/bermudd95/Syren.git
cd Syren
npm install
cp .env.example .env
# Edit .env with Firebase, MongoDB, and SMTP values
```

### Run

```bash
# API (default http://localhost:5000)
npm run server

# Frontend (default http://localhost:5173) — second terminal
npm run dev
```

Open `/roleSelect` to choose client, guard, or admin login.

Health check: `GET http://localhost:5000/health`

## Project layout

```text
Syren/
├── firebase.js                 # Client Firebase Auth init
├── src/
│   ├── App.jsx                 # Client dashboard shell
│   ├── main.jsx                # Routes + AuthProvider
│   ├── auth/                   # AuthContext, ProtectedRoute, roles
│   ├── components/             # UI cards, nav, map, video preview
│   ├── pages/                  # Auth, guard, admin, assistance
│   └── backend/
│       ├── server.js           # Express + Socket.IO entry
│       ├── config/             # Mongo + Firebase Admin
│       ├── routes/
│       ├── models/
│       ├── middleware/
│       ├── utilities/          # email, socket helpers
│       └── scripts/            # setAdminClaim
└── public/
```

## Environment

See [`.env.example`](.env.example). Never commit `.env` or service account JSON.

- **Frontend:** `VITE_FIREBASE_*`, `VITE_FRONTEND_URL`
- **Backend:** `PORT`, `FRONTEND_URL`, `MONGO_URI`, `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`, SMTP vars

Server code accepts either `FIREBASE_*` or legacy `VITE_FIREBASE_*` names for Admin credentials; prefer `FIREBASE_*` for secrets.

## API surface (high level)

| Prefix | Purpose |
| --- | --- |
| `GET /health` | Liveness (+ DB state when Mongo is connected) |
| `/api/password` | Password reset email |
| `/api/assistance` | Client assistance requests |
| `/api/admin` | Admin request management (`verifyFirebaseToken` + `requireAdmin`) |
| `/api/guardShift` | Guard check-in / shift endpoints (auth on mutating routes) |

Exact handlers live under `src/backend/routes/`.

## Development notes

- Camera tiles use static lab images under `src/assets/cameraViews/` (not live streams).
- `MobileDashboard` is still a stub component.
- Large Unsplash assets increase clone size; consider Git LFS or CDN later.
- CORS and Socket.IO origins follow `FRONTEND_URL` / `VITE_FRONTEND_URL`.

## Author

**Danny Bermudez** — [GitHub](https://github.com/bermudd95)

## License

Private / unlicensed unless a `LICENSE` file is added. Treat as portfolio source unless stated otherwise.
