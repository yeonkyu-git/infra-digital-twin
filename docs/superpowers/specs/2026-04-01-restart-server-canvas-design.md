# Restart Server Canvas Design

## Goal

Restart the product from a clean structure and deliver only one reliable workflow:

1. Register a server
2. Show the server on a canvas
3. Save and load that canvas through the backend

Everything else is out of scope for this phase.

## Repository Structure

- `frontend/`: single web app for server registration and canvas interaction
- `backend/`: single Node API for health check, server storage, and canvas persistence
- `db/`: SQLite database file, schema SQL, and seed/init scripts
- `docs/`: product and implementation documents
- `Old/`: archived legacy code and configuration

## Product Scope

### Included

- Single object type: `server`
- Create server from a simple form
- Place server cards on the canvas
- Drag existing server cards freely
- Save current canvas to backend
- Load saved canvas from backend

### Excluded

- Network objects
- Virtualization objects
- Multi-level palette taxonomy
- AI guidance
- Validation/risk review beyond basic request validation

## Backend

- Runtime: Node.js
- API shape:
  - `GET /health`
  - `GET /api/canvas`
  - `PUT /api/canvas`
- Persistence: SQLite file in `db/app.sqlite`
- Storage model:
  - one `canvas` table or equivalent persisted document
  - one `servers` table for normalized server records

The backend must be simple enough to understand without workspace tooling.

## Frontend

- Runtime: React + Vite with npm only
- Main screen:
  - simple top bar
  - server registration form
  - canvas area
- Interaction model:
  - add server from form
  - server appears on canvas
  - drag server card to reposition
  - save/load buttons call backend

## UX Direction

- Bright, modern, minimal
- No category tree
- No crowded side panels
- One obvious flow: add server, move server, save

## Success Criteria

- `npm install` works from the new root structure
- `npm run dev` starts frontend and backend cleanly
- A user can create a server, move it, save it, reload it, and see the same state
