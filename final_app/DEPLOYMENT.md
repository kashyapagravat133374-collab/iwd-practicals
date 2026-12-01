# Deployment guide (Practical 10)

> Status: **not deployed yet.** Everything below is ready, but creating the
> Render / Vercel / MongoDB Atlas accounts and pressing *Deploy* has to be done
> by the project owner. After deploying, put the live URL in the journal build
> script (`LIVE_APP_URL`) and in README.md.

## Option A (recommended): one Render web service

The root `Dockerfile` builds the React app and serves it from Flask with
gunicorn, so the site and the API share one URL (`/api/...`).

1. Create a free MongoDB Atlas cluster, a database user and allow access from
   Render (Network Access). Copy the connection string.
2. Push this repository to GitHub.
3. Render → **New → Blueprint** → choose the repository. Render reads
   `render.yaml` (Docker runtime, health check `/api/health`).
4. Enter `MONGO_URI` (the Atlas string) when asked. Do not commit it.
5. Wait for the first deploy (it downloads the models on first start) and open
   `https://<service-name>.onrender.com`.

Memory: measured locally, the backend container used about 380 MiB after
loading both models and answering one request of each kind (`docker stats`).
Render's free instance has 512 MB, which leaves little headroom, so the
blueprint uses the `starter` plan; the free plan can be tried by changing
`plan: free`, but it may restart under load. Free services also sleep when idle,
so the first request after a pause is slow.

## Option B: frontend on Vercel, backend on Render

1. Deploy the backend as above.
2. Vercel → **Add New Project** → import the repository, *Root Directory*
   `final_app/frontend` (framework Vite, `vercel.json` included).
3. Environment variable `VITE_API_URL=https://<backend>.onrender.com/api`.
4. On Render set `FRONTEND_ORIGIN=https://<project>.vercel.app` so CORS allows it.

## Checklist

- [x] `npm run build` creates the production frontend (`VITE_API_URL=/api`)
- [x] gunicorn (production WSGI server) instead of the Flask dev server
- [x] configuration only through environment variables; `.env` is git-ignored
- [x] CORS limited to `FRONTEND_ORIGIN`
- [x] health check endpoint `/api/health`
- [x] production image built and run locally (`scripts/build_production.sh`)
- [ ] MongoDB Atlas cluster and `MONGO_URI` (owner)
- [ ] Render / Vercel deployment and live URL (owner)
