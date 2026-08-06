# JourneySketch

JourneySketch is a travel route sketching app. The current MVP lets users open the editor immediately, create and edit a travel route sketch, and save the draft on their own device.

Authentication and cloud saving are intentionally not required for this MVP. Login, registration, PostgreSQL persistence, and backend-backed trip saving can be added later.

## Project Structure

```text
JourneySketch/
  frontend/   React, TypeScript, Vite, Tailwind CSS, React Router
  backend/    FastAPI, SQLAlchemy, Alembic, Pydantic
```

## Quick Start

Run the frontend first. This is enough to use the current MVP editor.

```bash
cd frontend
npm install
npm run dev
```

The Vite app runs at `http://localhost:5173` by default.

Open these routes in the browser:

```text
http://localhost:5173/         Landing page
http://localhost:5173/editor   Public editor
http://localhost:5173/demo     Public demo editor
```

## Frontend Commands

From `frontend/`:

```bash
npm run dev
npm run build
npm run preview
```

Use `npm run build` before shipping frontend changes. It runs TypeScript checks and creates the production Vite build.

## Map Configuration

The editor works without an API key or payment method.

It uses:

- MapLibre GL JS for interactive map rendering
- OpenFreeMap for the basemap
- OpenStreetMap Nominatim for place search
- OSRM public routing API for driving routes

No environment file is required for map functionality.

`VITE_MAP_STYLE_URL` is optional. If it is empty, the app uses OpenFreeMap Liberty:

```bash
VITE_MAP_STYLE_URL=
```

Required attribution is visible in the map and search UI.

This MVP uses public OpenStreetMap-based services. These services are appropriate for development and portfolio demonstrations but should be replaced or self-hosted for high-volume production usage.

## Backend Setup

The backend is present, but it is not required to create or edit a sketch in the current MVP. Start it only when working on API or database features.

Create and activate a virtual environment:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a local environment file:

```bash
cp .env.example .env
```

Run the API:

```bash
uvicorn app.main:app --reload
```

The API runs at `http://localhost:8000` by default.

Health check:

```bash
curl http://localhost:8000/api/health
```

## Running Frontend And Backend Together

Use two terminal windows:

Terminal 1:

```bash
cd frontend
npm run dev
```

Terminal 2:

```bash
cd backend
source .venv/bin/activate
uvicorn app.main:app --reload
```

Then open `http://localhost:5173/editor`.

## Current MVP Behavior

- Public navigation shows Home, Create Map, and Demo.
- Create Map opens `/editor`.
- The editor is accessible without signing in.
- The initial sketch includes Christchurch, Lake Tekapo, Mount Cook, and Queenstown.
- Trip title, stops, notes, coordinates, route colour, label style, canvas background, and transport mode are saved to `localStorage`.
- The localStorage key is `journeysketch.editor.trip`.
- The editor shows “Saved on this device” because there is no cloud saving yet.

## Database And Migrations

Alembic and SQLAlchemy are configured, but a live PostgreSQL database is not required for this foundation.

When a database is available, set `DATABASE_URL` in `backend/.env`, then run:

```bash
cd backend
alembic revision --autogenerate -m "create initial tables"
alembic upgrade head
```
