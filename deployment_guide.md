# SmartFinance AI – Deployment Guide

This guide details how to deploy the **SmartFinance AI** full-stack application (FastAPI backend + React frontend) to production hosting platforms.

---

## 1. Deploying the Backend (FastAPI)

FastAPI can be hosted on container/web hosting platforms like **Render**, **Railway**, or **Hugging Face Spaces**.

### Option A: Deploying on Render (Free / Low Cost)
1. Push your backend code to a **GitHub repository**.
2. Sign up on **[Render.com](https://render.com/)** and create a new **Web Service**.
3. Connect your GitHub repository.
4. Set the following build and run settings:
   - **Environment**: `Python`
   - **Build Command**: `pip install -r backend/requirements.txt`
   - **Start Command**: `uvicorn backend.main:app --host 0.0.0.0 --port $PORT`
5. In the **Environment** tab, add your environment variables:
   - `JWT_SECRET`: A secure random string (e.g. `your-random-secret-key-98765`).
   - `GEMINI_API_KEY`: Your official Gemini API Key from Google AI Studio.

---

## 2. Production Database Considerations (SQLite vs PostgreSQL)

By default, the backend uses **SQLite** (`smartfinance.db`), which is stored on the local disk. 
* **Important**: If you deploy on Render or Railway's free tier, the local disk is **ephemeral** (wiped out on every server restart or redeploy).

### Switching to PostgreSQL (Recommended for Production)
SQLAlchemy makes migrating databases extremely easy. You do not need to rewrite any queries:
1. Spin up a free PostgreSQL database instance (e.g., on **Render**, **Supabase**, or **Neon.tech**).
2. Get your connection string (e.g., `postgresql://user:password@host:port/dbname`).
3. Add a new Environment Variable on your hosting platform:
   - `DATABASE_URL`: Set it to your PostgreSQL connection string.
4. In [backend/database.py](file:///d:/ai-agent%20finance%20system/backend/database.py), update the engine initialization to read the environment variable:
   ```python
   DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./smartfinance.db")
   # For postgresql connection URLs, change "postgres://" to "postgresql://" if necessary
   if DATABASE_URL.startswith("postgres://"):
       DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql://", 1)
   ```
5. Install `psycopg2-binary` in your backend:
   - Add `psycopg2-binary==2.9.9` to `backend/requirements.txt`.

---

## 3. Deploying the Frontend (React)

Since the frontend builds into static HTML, CSS, and JS, it can be hosted for **free** on **Vercel**, **Netlify**, or **GitHub Pages**.

### If using Vite React (`frontend/` folder)
1. In [frontend/src/utils/api.js](file:///d:/ai-agent%20finance%20system/frontend/src/utils/api.js), set your production backend URL:
   ```javascript
   const BASE_URL = 'https://your-fastapi-backend-url.onrender.com';
   ```
2. Connect your GitHub repository to **Vercel** or **Netlify**.
3. Configure the build parameters:
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Root Directory**: `frontend`
4. Click **Deploy**.

---

### If using Single-File fallback (`open_dashboard.html`)
If you prefer to deploy the zero-dependency single-file page:
1. Open [open_dashboard.html](file:///d:/ai-agent%20finance%20system/open_dashboard.html) and update line 134 to point to your live backend service:
   ```javascript
   const API_URL = 'https://your-fastapi-backend-url.onrender.com';
   ```
2. Rename the file to `index.html`.
3. Drop it into a static hosting project on **Netlify** or **Vercel** as a single file. It will render instantly with zero compilation requirements.
