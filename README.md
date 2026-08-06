# JourneySketch

JourneySketch is a full-stack travel map application foundation. This initial version includes a React frontend, a FastAPI backend, SQLAlchemy models, and Alembic migration structure.

## Project Structure

```text
JourneySketch/
  frontend/   React, TypeScript, Vite, Tailwind CSS, React Router
  backend/    FastAPI, SQLAlchemy, Alembic, Pydantic
```

## Frontend

```bash
cd frontend
npm install
npm run dev
```

The Vite app runs at `http://localhost:5173` by default.

Useful commands:

```bash
npm run build
npm run preview
```

## Backend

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

## Database And Migrations

Alembic and SQLAlchemy are configured, but a live PostgreSQL database is not required for this foundation.

When a database is available, set `DATABASE_URL` in `backend/.env`, then run:

```bash
cd backend
alembic revision --autogenerate -m "create initial tables"
alembic upgrade head
```
