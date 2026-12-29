# Password Security Analyzer & Generator

A simple password utility built with **React + Vite** and a **Node.js/Express API**. It analyzes password strength, detects basic weaknesses, gives security recommendations, and generates secure random passwords.

## Phase 1 — Frontend

- Minimal, responsive white-theme interface
- Password strength analyzer with a 5-level strength meter
- Strength checklist: length, lowercase, uppercase, number, symbol
- Password generator with a length slider (8–64 characters)
- Show/hide password and copy-to-clipboard controls
- Local fallback so the UI still works if the API is not running

## Phase 2 — Backend API

- `POST /api/analyze` — analyzes a password and returns score, label, checks, weaknesses, and recommendations
- `POST /api/generate` — generates a secure random password with length and character-type options
- Basic weakness detection: short length, missing character types, common words, repeated characters, predictable sequences, numbers only
- Security recommendations for each weakness
- Passwords are never logged or stored
- Frontend calls the API and falls back to the same shared logic if the API is offline

## Run locally

```bash
npm install
npm run dev
```

This starts:

- Frontend: `http://localhost:5173`
- API: `http://localhost:3001`

Other scripts:

```bash
npm run dev:client   # frontend only
npm run dev:server   # API only
npm run build        # production frontend build
npm run start        # API only
```

## Project structure

```text
shared/
  password.js     Shared analysis, weakness detection, and generation logic
server/
  index.js        Express API (Phase 2)
src/
  App.jsx         UI and state
  App.css         White-theme responsive styles
  api.js          Frontend API client
  password.js     Local fallback re-export
  main.jsx        React entry point
```

## Environment variables

Copy `.env.example` to `.env` and fill in values when needed. Never commit `.env`.

```text
PORT=3001
CLIENT_ORIGIN=http://localhost:5173
VITE_API_URL=
```

Supabase variables are added in Phase 3 and Phase 4.

## Security notes

- No API keys or secrets are stored in the code.
- `.env` files are ignored by Git.
- Passwords stay in the browser tab and are only sent to the local API for analysis/generation.
- Phase 3 will add Supabase/PostgreSQL preference storage (never actual passwords).
- Phase 4 will add authentication and per-user access control.

## Roadmap

- [x] Phase 1 — Requirement analysis and frontend
- [x] Phase 2 — Backend API, weakness detection, recommendations
- [ ] Phase 3 — Database integration and saved preferences
- [ ] Phase 4 — Secure authentication and session management
