# Password Security Analyzer & Generator

A simple password utility built with **React + Vite**. Phase 1 covers the frontend: password strength analysis, strength indicators, and secure password generation.

## Phase 1 features

- Minimal, responsive white-theme interface
- Password strength analyzer with a 5-level strength meter
- Strength checklist: length, lowercase, uppercase, number, symbol
- Password generator with a length slider (8–64 characters)
- Cryptographically secure random generation using the browser's `crypto.getRandomValues`
- Show/hide password and copy-to-clipboard controls
- No passwords are sent to a server or saved in this phase

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`).

Build for production:

```bash
npm run build
npm run preview
```

## Project structure

```text
src/
  App.jsx       UI and state
  App.css       White-theme responsive styles
  password.js   Strength analysis and secure generation logic
  main.jsx      React entry point
```

## Security notes

- No API keys or secrets are stored in the code.
- `.env` files are ignored by Git.
- Passwords stay in the browser tab during Phase 1.
- Phase 2 will move analysis and generation to a Node.js API.
- Phase 3 will add Supabase/PostgreSQL preference storage (never actual passwords).
- Phase 4 will add authentication and per-user access control.

## Roadmap

- [x] Phase 1 — Requirement analysis and frontend
- [ ] Phase 2 — Backend API, weakness detection, recommendations
- [ ] Phase 3 — Database integration and saved preferences
- [ ] Phase 4 — Secure authentication and session management
