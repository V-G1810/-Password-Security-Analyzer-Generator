# Password Security Analyzer & Generator

A simple password utility built with **React + Vite**, a **Node.js/Express API**, and **Supabase (PostgreSQL + Auth)**. It analyzes password strength, detects basic weaknesses, gives security recommendations, generates secure random passwords, and saves each user's generator preferences.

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

## Phase 3 — Database integration

- `Users` table linked to Supabase Auth users
- `Security_Preferences` table stores only generator settings: length and character-type choices
- `GET /api/preferences` loads the logged-in user's saved settings
- `PUT /api/preferences` saves the logged-in user's settings
- Row Level Security (RLS) restricts every row to its owner
- Actual passwords are never stored in the database

### Supabase setup

1. Create a project at https://supabase.com.
2. Open **SQL Editor** and run `supabase/schema.sql`.
3. Copy `.env.example` to `.env` and fill in your project values:

```text
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

4. In Supabase **Authentication → Providers**, keep Email enabled. For quick local testing, you can disable email confirmation; otherwise confirm the email before logging in.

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
  password.js       Shared analysis, weakness detection, and generation logic
server/
  index.js          Express API (Phase 2 and 3)
  supabase.js       Server-side Supabase client and token verification
supabase/
  schema.sql        Users and Security_Preferences tables, RLS, triggers
src/
  App.jsx           UI and state
  App.css           White-theme responsive styles
  api.js            Frontend API client
  password.js       Local fallback re-export
  main.jsx          React entry point
```

## Environment variables

Copy `.env.example` to `.env` and fill in values. Never commit `.env`.

```text
PORT=3001
CLIENT_ORIGIN=http://localhost:5173
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_API_URL=
```

## Security notes

- No API keys or secrets are stored in the code.
- `.env` files are ignored by Git.
- Passwords stay in the browser tab and are only sent to the local API for analysis/generation.
- The database stores only generator preferences, never actual passwords.
- Phase 4 will add registration, login, and session handling in the UI.

## Roadmap

- [x] Phase 1 — Requirement analysis and frontend
- [x] Phase 2 — Backend API, weakness detection, recommendations
- [x] Phase 3 — Database integration and saved preferences
- [ ] Phase 4 — Secure authentication and session management


this is the application on vercel you can try it through this link
https://password-security-analyzer-generato.vercel.app/ 
