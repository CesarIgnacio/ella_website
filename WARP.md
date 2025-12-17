# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Project overview
This repo is a small React (Vite) portfolio site with an optional local upload server:
- Frontend: Vite + React app under `src/`, built to `dist/`.
- Backend (optional for local authoring): `server.js` Express server that accepts image uploads and serves them from `public/img/`.

## Common commands
All commands are run from the repo root.

### Install
- `npm ci`
  - Use when you want a clean, lockfile-respecting install (recommended in CI).
- `npm install`
  - Use for day-to-day local installs.

### Run (frontend)
- `npm run dev`
  - Starts the Vite dev server.

### Run (upload server)
- `npm run server`
  - Starts the Express upload server (defaults to port 4000).
  - Serves uploaded images from `/img/*` (static files under `public/img/`).

Note: There is no `concurrently` script; run frontend + server in two terminals when developing upload flows.

### Lint
- `npm run lint`
  - Runs ESLint (flat config in `eslint.config.js`).

### Build / preview
- `npm run build`
  - Builds the production bundle into `dist/`.
- `npm run preview`
  - Serves the `dist/` output via Vite preview.

### Tests
No test runner/scripts are currently configured in `package.json`.

## High-level architecture

### Frontend entry points
- `index.html` mounts the app at `#root` and loads `src/main.jsx`.
- `src/main.jsx` renders `<App />`.

### UI composition
`src/App.jsx` is the stateful “controller” for the entire UI:
- Owns the main React state (selected category/year, editor mode, theme, library contents).
- Passes props + callbacks down to mostly-presentational components in `src/components/`:
  - `Sidebar.jsx`: category/year navigation + (editor-only) CRUD for categories/years.
  - `Topbar.jsx`: title/theme toggle/editor status + login/logout.
  - `Gallery.jsx`: renders the selected set of works + (editor-only) upload/replace/delete UI.
  - `AuthModal.jsx`: client-side login modal.

Styling is primarily in `src/App.css` with Tailwind available (see `src/index.css`, `tailwind.config.js`). Theme switching is done via a `data-theme` attribute on `document.documentElement`.

### Data model and persistence
There are two different “stores”:

1) Categories + years: persisted in the browser
- `src/lib/db.js` uses `sql.js` (SQLite compiled to WASM) in the browser.
- Schema:
  - `art_types(name)`
  - `art_years(type_name, year)`
- Persistence: serialized DB is stored in `localStorage` under key `ellaStudioDb`.
- `seedIfEmpty()` seeds the DB from the hardcoded `initialArtLibrary` in `src/App.jsx` (only types/years are seeded).

2) Works (images): not persisted in the browser DB
- The list of works per (category, year) primarily comes from `initialArtLibrary` in `src/App.jsx`.
- Uploading/replacing images updates React state in-memory; on reload, those new items are not rehydrated from any persistent store.

### Editor mode
“Editor” is purely client-side:
- `src/App.jsx` checks for an `ella_editor` cookie and sets editor mode.
- Credentials are hardcoded in `src/App.jsx` and set the cookie for 7 days.

### Upload server (local Node/Express)
`server.js` provides a minimal API for image file management:
- `POST /upload` (multipart form-data, `image` field)
  - Uses `multer` to store images under `public/img/<category>/<year>/<original_filename>`.
  - Responds with `{ path, filename }` where `path` is a public URL path (e.g. `/img/Paintings/2025/foo.jpg`).
- `POST /delete` (JSON body: `{ path }`)
  - Deletes the file under `public/` that corresponds to the given URL path.
- `GET /img/*`
  - Static file serving from `public/img`.

The frontend is currently hardcoded to use `http://localhost:4000` as the upload server base URL.

## Repo-specific rules to follow
Formatting/style is primarily enforced via ESLint (`eslint.config.js`, which ignores `dist/`).

The codebase generally follows:
- Functional components (no classes)
- 2-space indentation
- Single quotes and no semicolons

## Notes on potentially confusing files
- `src/handle_func.js`, `src/handle_utils.js` (and the duplicates under `src/utils/`) define handler factories, but the current app logic is implemented directly in `src/App.jsx`. If you refactor, verify which copies are actually imported before changing them.