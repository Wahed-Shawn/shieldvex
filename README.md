# ShieldVex: Protect Your Identity Before AI Steals It

ShieldVex guards creators against deepfake and impersonation misuse: **Photo Guard** (early access), **Verified Report** (live today), and **Privacy Guarantee**. Upload once — guarded, checked if AI-generated, and stopped if misused or deepfaked. English-first, Bangla support.

The live Check engine combines three local analysis tools:

1. **Image authenticity:** a CNN distinguishes CIFAKE REAL-like from AI-generated-like images. Included: exactly **2,000 REAL + 2,000 FAKE** images.
2. **Message/email phishing risk:** a text classifier estimates whether submitted message or email text resembles phishing/benign examples. Included: **20,136 labeled text records**.
3. **Website URL phishing risk:** a URL-character model estimates phishing risk; the API **does not open or contact the submitted website**. Included: **10,000 balanced URLs (5,000 per class)**.

The UI is a premium React + Vite site (rotating guarded-identity hero, Check section, pricing for creators, team). The backend is a Flask API, unchanged from the original engine. A single Jupyter notebook audits data, trains and evaluates all models, and exports artifacts for Flask.

> **Important:** This is an educational prototype, not a security product, forensic system, or definitive fraud/authenticity verdict. Dataset performance does not prove generalization. Never rely on it alone for payments, identity, employment, legal or other high-impact decisions.

## Included project files

- `dataset/train/REAL/`, `dataset/train/FAKE/`: the balanced 4,000-image CIFAKE sample.
- `dataset/sample_manifest.csv`: original CIFAKE image path and fixed random sampling seed for every packaged image.
- `dataset/text/phishing_texts.csv.gz`: all 20,136 nonempty text records from the `texts.json` portion of a public phishing corpus; labels are `0=benign`, `1=phishing` per its dataset card.
- `dataset/urls/phishing_urls.csv`: a fixed-seed balanced sample of 10,000 URLs from PhiUSIIL; `risk_label` is `1=phishing`, `0=legitimate`.
- `notebooks/deepfake_detection_end_to_end.ipynb`: one ordered workflow for data checks, image CNN training, text and URL pipelines, held-out evaluation, and export of all artifacts.
- `backend/`: Flask API with endpoints for image, text, URL, and readiness status.
- `frontend/`: responsive React + Vite ShieldVex site.
- `train_models.py`: trains all three models from the included datasets into `artifacts/`.
- `RUN_SHIELDVEX.md`: shortest path to run backend + frontend.

## Dataset sources and class details

**Images — CIFAKE.** REAL images originate from CIFAR-10. FAKE images were generated for CIFAKE with Stable Diffusion 1.4. Packaged images are a fixed-seed random sample (seed `2026`) of 2,000 from each CIFAKE training class. They are 32×32 pixels and depict the CIFAR-10 categories, not a representative collection of faces or videos. Source and sample mapping: <https://github.com/jordan-bird/CIFAKE-Real-and-AI-Generated-Synthetic-Images>. Paper: Bird & Lotfi, *CIFAKE: Image Classification and Explainable Identification of AI-Generated Synthetic Images*, arXiv:2303.14126 / IEEE Access (2024): <https://arxiv.org/abs/2303.14126>.

**Message/email text.** This uses the `texts.json` subset from the Hugging Face `ealvaradob/phishing-dataset` collection. Its dataset card describes a compilation that can include email, SMS/message, URLs, and website text, and states `1=Phishing`, `0=Benign`. The project retains its source label values. This mixed, mostly English corpus is not a dedicated financial-fraud dataset, so the model should report an estimated phishing risk rather than claim to detect all fraud. Source card and component attribution: <https://huggingface.co/datasets/ealvaradob/phishing-dataset>. The card lists Apache-2.0 for the compilation; underlying source data can have separate terms, so consult its card and original component sources before redistribution or commercial use.

**Website URLs.** From UCI's PhiUSIIL Phishing URL Dataset. UCI label `1=legitimate`, `0=phishing`; in our shipped CSV `risk_label` is reversed to the API convention `1=phishing`, `0=legitimate`. There are 5,000 rows per class, sampled with seed `2026`. The source contains webpage-derived features, but this project trains only on raw URL strings; the API does not fetch pages or check live reputation. UCI dataset description/license (CC BY 4.0): <https://archive.ics.uci.edu/dataset/967/phiusiil+phishing+url+dataset>.

See `DATASET-LICENSE.txt` and the dataset subfolder README files for details. Preserve those notices when sharing this project.

## Requirements

- Python 3.10 or later; 3.11 is also suitable.
- Node.js 20 or later and npm.
- For training, allow several minutes on CPU; NVIDIA CUDA speeds up the image CNN when installed compatibly. The text and URL pipelines train locally on CPU.

### 1. Extract and set up Python

Open a terminal in the extracted `deepfake-detection-project` root.

**Windows PowerShell:**

```powershell
py -3.10 -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
```

**macOS/Linux:**

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install --upgrade pip
pip install -r requirements.txt
```

If PowerShell blocks environment activation, use `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once, then activate again. Install the PyTorch wheel compatible with your OS/CUDA if the default `torch` install is not suitable; see <https://pytorch.org/get-started/locally/>.

### 2. Train all three models in one notebook

From the project root, with the virtual environment active:

```bash
jupyter lab
```

Open `notebooks/deepfake_detection_end_to_end.ipynb`, then choose **Run All**. Wait until all cells complete. It will produce these files under `artifacts/`:

```text
best_model.pth       # image model
class_names.json     # image output label order: REAL, FAKE
text_model.joblib    # email/message phishing-risk model
url_model.joblib     # URL phishing-risk model
```

The notebook reports separate held-out metrics for each dataset. They are in-dataset test scores only, not real-world guarantees. Training the image model may take minutes on CPU. Do not stop the notebook before the final artifact-export cells.

### 3. Start Flask API

Open a terminal at the project root, activate the same Python environment, and run:

```bash
python backend/app.py
```

The API runs at `http://localhost:5000`. Leave this terminal open. Readiness status:

```bash
curl http://localhost:5000/api/health
```

API endpoints:

- `GET /api/health`: reports whether each model artifact exists.
- `POST /api/predict`: image upload as multipart field `file` (maximum 10 MB).
- `POST /api/analyze-text`: JSON body `{"text":"...message or email body..."}`.
- `POST /api/analyze-url`: JSON body `{"url":"https://example.com/path"}`.

Text and URL endpoints return a risk score and optional observable pattern indicators. A low score does not mean safe. For URLs, only the submitted string is assessed; the service never follows redirects, resolves DNS, or visits the URL.

### 4. Start the ShieldVex site

Open another terminal:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

On Windows PowerShell, use `Copy-Item .env.example .env`. Open the local Vite address shown in the terminal, usually `http://localhost:5173`. Use the Check section tabs to choose Image, Message, or Link. For another Flask address, change `VITE_API_URL` in `frontend/.env` and restart Vite.

To build frontend production assets: `npm run build` from `frontend/`. `frontend/dist/` is created. Flask's built-in server is for local development only, not production deployment.

## Privacy and safety notes

All model inference happens in the local Flask process if you run this app locally. The app does not save submitted image, message, or URL content; recent-check history exists only in browser memory for the current session. Avoid pasting passwords, account numbers, private messages, or other sensitive data. The URL analyzer does not contact websites, which reduces SSRF and accidental navigation risk but also means it has no live reputation or page-content signals.

## Citation

- Bird, J. J., & Lotfi, A. (2024). CIFAKE: Image Classification and Explainable Identification of AI-Generated Synthetic Images. *IEEE Access*. Preprint: <https://arxiv.org/abs/2303.14126>.
- Prasad, A., & Chandra, S. (2024). PhiUSIIL Phishing URL Dataset. UCI Machine Learning Repository. DOI: <https://doi.org/10.1016/j.cose.2023.103545>.
- Almeida, T., & Hidalgo, J. (2011). SMS Spam Collection. UCI Machine Learning Repository. DOI: <https://doi.org/10.24432/C5CC84>. (Background text corpus lineage; the shipped mixed text subset's card lists further component sources.)

## One-page result reports

After any successful image, text, or URL check, use the report actions beneath the result:

- **Print** opens the browser print dialog and prints only the branded one-page report. Choose a printer or “Save as PDF” in the dialog.
- **PDF** downloads a one-page PDF report directly.
- **Share** uses the browser/device share sheet to share the PDF when supported. Otherwise it shares/copies a privacy-safe text summary; the PDF button remains available for attaching the full report.

Each report includes a report ID and timestamp, modality, assessment, score, indicators, model/dataset context, and limitations. For privacy, it does **not** include pasted message/email text or the full URL path/query; URLs are represented by host, and the image filename is shown as a reference. Reports are informational estimates, not proof of authenticity or fraud.
