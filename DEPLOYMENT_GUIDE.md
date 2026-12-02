# Deployment Guide (`DEPLOYMENT_GUIDE.md`)

## 1. GitHub Repository Setup
1. Initialize Git in `RT02 WEBSITE/` (after installing Git if not present):
   ```powershell
   git init
   git add .
   git commit -m "Initial commit: RETURNIQ RT-02 platform"
   git branch -M main
   git remote add origin https://github.com/<your-org>/returniq-rt02.git
   git push -u origin main
   ```

## 2. Backend Deployment (Render)
1. Create a **New Web Service** on Render pointing to `backend/` (uses `backend/render.yaml` and `backend/Procfile`).
2. Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
3. Set environment variables:
   - `DATABASE_URL` = your managed PostgreSQL connection string (or omit for demo SQLite)
   - `CORS_ORIGINS` = `https://<your-vercel-app>.vercel.app`
   - `DEMO_MODE` = `true`
4. Verify `https://<your-render-app>.onrender.com/api/health`.

## 3. Frontend Deployment (Vercel)
1. Import the repository in Vercel with **Root Directory** set to `frontend` (`frontend/vercel.json` included).
2. Set environment variable:
   - `NEXT_PUBLIC_API_URL` = `https://<your-render-app>.onrender.com`
3. Deploy and verify all 11 routes on `https://<your-vercel-app>.vercel.app`.
