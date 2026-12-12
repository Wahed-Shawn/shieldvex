import io
import os
import re
import ipaddress
from pathlib import Path
from urllib.parse import urlparse

import joblib
import torch
from flask import Flask, jsonify, request
from flask_cors import CORS
from PIL import Image, UnidentifiedImageError
from torchvision import transforms

from model import DeepfakeCNN

BASE = Path(__file__).resolve().parent
ARTIFACTS = Path(os.getenv("ARTIFACT_DIR", BASE.parent / "artifacts"))
IMAGE_PATH = Path(os.getenv("IMAGE_MODEL_PATH", ARTIFACTS / "best_model.pth"))
TEXT_PATH = Path(os.getenv("TEXT_MODEL_PATH", ARTIFACTS / "text_model.joblib"))
URL_PATH = Path(os.getenv("URL_MODEL_PATH", ARTIFACTS / "url_model.joblib"))
DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")
app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")}})
app.config["MAX_CONTENT_LENGTH"] = 10 * 1024 * 1024
transform = transforms.Compose([transforms.Resize((32, 32)), transforms.ToTensor(),
                                transforms.Normalize((0.5,) * 3, (0.5,) * 3)])
image_model = None
text_model = None
url_model = None


def load_image_model():
    global image_model
    if image_model is None:
        if not IMAGE_PATH.exists():
            raise FileNotFoundError(f"Image model missing at {IMAGE_PATH}. Run the notebook's image training section first.")
        image_model = DeepfakeCNN().to(DEVICE)
        try:
            state = torch.load(IMAGE_PATH, map_location=DEVICE, weights_only=True)
        except TypeError:
            state = torch.load(IMAGE_PATH, map_location=DEVICE)
        image_model.load_state_dict(state)
        image_model.eval()
    return image_model


def load_joblib(path, kind):
    if not path.exists():
        raise FileNotFoundError(f"{kind} model missing at {path}. Run all model-training sections in the notebook first.")
    return joblib.load(path)


def predict_binary(model, value):
    probabilities = model.predict_proba([value])[0]
    classes = list(model.classes_)
    risk_index = classes.index(1)
    return float(probabilities[risk_index])


TEXT_FLAGS = [
    ("urgent language", re.compile(r"\b(urgent|immediately|act now|suspended|expires today)\b", re.I)),
    ("credential request", re.compile(r"\b(password|one[- ]time code|otp|verification code|login credentials)\b", re.I)),
    ("payment or prize bait", re.compile(r"\b(prize|winner|claim now|gift card|wire transfer|crypto payment)\b", re.I)),
    ("link present", re.compile(r"https?://|www\.", re.I)),
]


def text_indicators(text):
    return [name for name, pattern in TEXT_FLAGS if pattern.search(text)]


def url_indicators(url):
    normalized = url if re.match(r"^https?://", url, re.I) else "http://" + url
    p = urlparse(normalized)
    host = (p.hostname or "").lower()
    flags = []
    try:
        ipaddress.ip_address(host)
        flags.append("IP address used instead of a domain")
    except ValueError:
        pass
    if p.scheme != "https":
        flags.append("not using HTTPS")
    if "@" in p.netloc:
        flags.append("@ symbol in authority section")
    if host.startswith("xn--") or ".xn--" in host:
        flags.append("internationalized/punycode domain")
    if len(normalized) > 100:
        flags.append("unusually long URL")
    if host.count(".") >= 4:
        flags.append("many subdomain levels")
    if re.search(r"bit\.ly|tinyurl\.com|t\.co|goo\.gl|ow\.ly|is\.gd", host):
        flags.append("URL shortener domain")
    return flags


@app.get("/api/health")
def health():
    return jsonify({"status": "ok", "models": {"image": IMAGE_PATH.exists(), "text": TEXT_PATH.exists(), "url": URL_PATH.exists()},
                    "device": str(DEVICE), "url_mode": "lexical only; no website is opened",
                    "disclaimer": "Educational risk-estimation demo, not a definitive security verdict."})


@app.post("/api/predict")
def predict_image():
    if "file" not in request.files:
        return jsonify({"error": "Upload an image using the 'file' field."}), 400
    uploaded = request.files["file"]
    if not uploaded.filename:
        return jsonify({"error": "No file selected."}), 400
    try:
        image = Image.open(io.BytesIO(uploaded.read())).convert("RGB")
    except (UnidentifiedImageError, OSError, ValueError):
        return jsonify({"error": "Could not read image. Use a valid JPG, PNG, or WEBP."}), 400
    try:
        net = load_image_model()
    except FileNotFoundError as exc:
        return jsonify({"error": str(exc)}), 503
    with torch.inference_mode():
        probs = torch.softmax(net(transform(image).unsqueeze(0).to(DEVICE)), dim=1)[0].cpu().tolist()
    idx = int(max(range(2), key=lambda i: probs[i]))
    labels = ["REAL_LIKE", "AI_GENERATED_LIKE"]
    return jsonify({"type": "image", "label": labels[idx], "confidence": round(probs[idx], 4),
                    "probabilities": {labels[i]: round(probs[i], 4) for i in range(2)},
                    "note": "CIFAKE 32x32 benchmark resemblance only; not proof of image origin."})


@app.post("/api/analyze-text")
def analyze_text():
    data = request.get_json(silent=True) or {}
    text = str(data.get("text", "")).strip()
    if len(text) < 8:
        return jsonify({"error": "Paste at least 8 characters of message or email text."}), 400
    if len(text) > 50000:
        return jsonify({"error": "Text is too long. Maximum length is 50,000 characters."}), 400
    try:
        model = load_joblib(TEXT_PATH, "Text/message")
    except FileNotFoundError as exc:
        return jsonify({"error": str(exc)}), 503
    score = predict_binary(model, text)
    label = "PHISHING_RISK" if score >= 0.5 else "BENIGN_LIKE"
    return jsonify({"type": "text", "label": label, "risk_score": round(score, 4),
                    "indicators": text_indicators(text),
                    "note": "Trained on a mixed email/message phishing corpus. A benign-like result does not establish safety."})


@app.post("/api/analyze-url")
def analyze_url():
    data = request.get_json(silent=True) or {}
    raw = str(data.get("url", "")).strip()
    if not raw or len(raw) > 4096:
        return jsonify({"error": "Enter a URL (up to 4,096 characters)."}), 400
    candidate = raw if re.match(r"^https?://", raw, re.I) else "http://" + raw
    parsed = urlparse(candidate)
    if parsed.scheme not in ("http", "https") or not parsed.hostname or "." not in parsed.hostname:
        return jsonify({"error": "Enter a valid domain or http(s) URL."}), 400
    try:
        model = load_joblib(URL_PATH, "URL")
    except FileNotFoundError as exc:
        return jsonify({"error": str(exc)}), 503
    score = predict_binary(model, raw)
    return jsonify({"type": "url", "label": "PHISHING_RISK" if score >= 0.5 else "LEGITIMATE_LIKE",
                    "risk_score": round(score, 4), "indicators": url_indicators(raw),
                    "host": parsed.hostname,
                    "note": "URL text only; this service does not visit the site or check live reputation."})


@app.errorhandler(413)
def too_large(_):
    return jsonify({"error": "Image too large. Maximum upload size is 10 MB."}), 413


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.getenv("PORT", "5000")), debug=False)
