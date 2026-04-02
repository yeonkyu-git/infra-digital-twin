# Restart Server Canvas Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the unstable pnpm workspace with a clean npm-based backend/frontend/db layout and rebuild a minimal server canvas product.

**Architecture:** Archive the existing repository into `Old/`, then create a small full-stack app composed of a Node backend, a React frontend, and a SQLite database folder. Persist only server canvas state and defer all non-server domains.

**Tech Stack:** npm, React, Vite, Node.js, SQLite

---

### Task 1: Archive Legacy Workspace

**Files:**
- Create: `Old/`
- Modify: root file structure

- [ ] **Step 1: Move legacy directories into `Old/`**
- [ ] **Step 2: Preserve `docs/` at root**
- [ ] **Step 3: Remove pnpm workspace config from the active root**
- [ ] **Step 4: Verify root now contains only the new top-level structure**

### Task 2: Create New Root Tooling

**Files:**
- Create: `package.json`
- Create: `.gitignore`
- Create: `README.md`

- [ ] **Step 1: Write a new root `package.json` using npm work orchestration only**
- [ ] **Step 2: Add root scripts for backend and frontend dev**
- [ ] **Step 3: Add ignore rules for new build and database artifacts**
- [ ] **Step 4: Verify `npm` commands match the new structure**

### Task 3: Scaffold Database Layer

**Files:**
- Create: `db/schema.sql`
- Create: `db/init.js`
- Create: `db/app.sqlite` (runtime artifact)

- [ ] **Step 1: Define a minimal schema for saved canvas and servers**
- [ ] **Step 2: Write an init script that creates the SQLite schema**
- [ ] **Step 3: Run the init script and verify the database file is created**

### Task 4: Build Backend

**Files:**
- Create: `backend/package.json`
- Create: `backend/src/server.js`
- Create: `backend/src/db.js`
- Create: `backend/src/routes/canvas.js`
- Create: `backend/src/routes/health.js`

- [ ] **Step 1: Write a failing backend health/canvas test or request check**
- [ ] **Step 2: Implement the minimal backend server**
- [ ] **Step 3: Implement SQLite-backed load/save for canvas state**
- [ ] **Step 4: Verify backend endpoints work locally**

### Task 5: Build Frontend

**Files:**
- Create: `frontend/package.json`
- Create: `frontend/index.html`
- Create: `frontend/vite.config.js`
- Create: `frontend/src/main.jsx`
- Create: `frontend/src/App.jsx`
- Create: `frontend/src/styles.css`
- Create: `frontend/src/api.js`

- [ ] **Step 1: Write a failing frontend test or manual behavior target**
- [ ] **Step 2: Implement a simple server registration form**
- [ ] **Step 3: Implement a minimal draggable server canvas**
- [ ] **Step 4: Implement save/load integration with backend**
- [ ] **Step 5: Verify the intended user flow works**

### Task 6: Verify and Clean Up

**Files:**
- Modify: final project structure as needed

- [ ] **Step 1: Run backend startup verification**
- [ ] **Step 2: Run frontend startup verification**
- [ ] **Step 3: Run the end-to-end manual flow: add server, move server, save, load**
- [ ] **Step 4: Report remaining gaps honestly**
