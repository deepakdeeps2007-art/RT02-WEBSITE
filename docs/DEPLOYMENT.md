# Deployment Guide

## Database Configuration (PostgreSQL for Production)

By default, local demo mode uses SQLite (`sqlite:///./returniq.db`). For production deployment with PostgreSQL:

1. Install `psycopg2-binary` in `backend/.venv`.
2. Set `DATABASE_URL=postgresql+psycopg2://user:password@host:5432/returniq` in your environment.
3. Run Uvicorn behind a reverse proxy (Nginx / Caddy) with HTTPS:
   ```bash
   uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 2
   ```

## Frontend Production Build

1. Set `NEXT_PUBLIC_API_URL=https://your-api-domain.com` in `frontend/.env.local`.
2. Build and start:
   ```bash
   npm run build
   npm run start
   ```
