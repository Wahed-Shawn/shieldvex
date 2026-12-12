# ShieldVex — free live link (now) / real domain (at launch)
## Backend free: Render + poke bot
1. Create account at render.com (Shawn does this — Ana never signs in without permission).
2. New -> Blueprint -> connect the GitHub repo (render.yaml at project root does the rest),
   or New Web Service manually with the build/start commands from render.yaml.
3. API link: https://shieldvex-api.onrender.com — test /api/health (all three models true).
   Measured backend memory: ~247 MB, fits Render free 512 MB.
4. Poke bot (keeps it awake): free account at uptimerobot.com or cron-job.org,
   HTTP monitor on https://shieldvex-api.onrender.com/api/health every 10 minutes.
   Render free sleeps after 15 idle minutes; 750 free hours/month covers one service 24/7 (744 h).
## Frontend free: Vercel
1. Create account at vercel.com, import the GitHub repo.
2. Root directory: frontend. Framework preset: Vite.
3. Environment variable: VITE_API_URL = https://shieldvex-api.onrender.com
4. Deploy -> https://shieldvex.vercel.app (name may vary).
## Note
Hugging Face Docker Spaces now require PRO ($9/mo) to create — not the free route anymore.
## At launch
Custom domain + always-on VPS; update VITE_API_URL only. No code change.
