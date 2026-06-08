# Inventory & Order Management System

This repository contains a full-stack inventory and order management system.

## Live Links
- GitHub Repo: https://github.com/nishant2-1/inventory-order-system
- Docker Hub (backend image): https://hub.docker.com/r/nishant72143/inventory-backend
- Frontend: https://inventory-order-system-git-main-nishant2-1s-projects.vercel.app
- Backend API: https://inventory-backend-5pps.onrender.com

## What we built
- Backend: FastAPI, SQLAlchemy models for Products, Customers, Orders, and OrderItems.
- Frontend: React + TypeScript (Vite) with pages for Products, Customers, and Orders.
- Deployment: Docker + docker-compose for local orchestration; frontend served via nginx in Docker and can be deployed to Vercel; backend deploys to Render/Heroku.

## Features (Working)
- Create, list, update, delete Products (with unique SKU validation).
- Create, list, update, delete Customers (with unique email validation).
- Create Orders with stock validation and automatic stock decrement.
- Update order status (pending, completed, cancelled).
- Frontend connects to backend via `VITE_API_URL` environment variable.

## Development
1. Create a Python 3.11 virtual environment and install backend deps:
```bash
python3.11 -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements.txt
```
2. Start backend (local dev):
```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```
3. Start frontend (local dev):
```bash
cd frontend
npm install
npm run dev
```

## Production
- Use the included `.env.example` files in `backend/` and `frontend/` to configure runtime variables.
- Build the frontend with `npm run build` and serve the output from a static web server.
- Use the backend Dockerfile for production containers; it now enables `PYTHONUNBUFFERED` and runs Uvicorn with `--proxy-headers --workers 4`.
- The backend should use a managed PostgreSQL database and secure credentials in production.
- For production DB schema changes, migrate away from `Base.metadata.create_all()` and use Alembic migrations.

## Branches
- `main`: primary development branch
- `fix/errors`: contains workspace fixes and IDE settings to resolve Python import issues and workspace configuration

## Notes
- Do not commit `.venv/` — it's ignored.
- The frontend expects `VITE_API_URL` at build/runtime; set this in Vercel or `.env` when building locally.
