# ShieldVex — run it
Framework: React + Vite (frontend) + Flask (backend). Backend/endpoints unchanged from Yam1nX/Deepfake.
Models in artifacts/ were trained from the repo datasets (train_models.py).
## Backend
python -m venv .venv
.venv\Scripts\activate   (Windows)  /  source .venv/bin/activate (macOS/Linux)
pip install -r backend/requirements.txt
python backend/app.py        -> http://localhost:5000/api/health
## Frontend
cd frontend
npm install
npm run dev                  -> http://localhost:5173
