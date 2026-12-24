"""Voix de Sahbi : VoxCPM sur http://127.0.0.1:8096 (séparé de Gemini)."""
import hashlib, io, json, os, re, threading, time
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
import numpy as np, soundfile as sf
from voxcpm import VoxCPM

HERE = os.path.dirname(os.path.abspath(__file__))
PRIVE = os.path.expanduser("~/dwyeti_private")
REF = os.environ.get("VOIX_REF") or os.path.join(PRIVE, "voix_sahbi.wav")
if not os.path.isfile(REF):
    REF = os.path.join(HERE, "tts-local", "voix_sahbi.wav")
REF_TEXT = os.environ.get("VOIX_TEXTE", "").strip()  # transcription exacte : facultative
if not REF_TEXT and os.path.isfile(os.path.join(PRIVE, "voix.txt")):
    REF_TEXT = open(os.path.join(PRIVE, "voix.txt"), encoding="utf-8").read().strip()
STEPS = int(os.environ.get("TTS_STEPS", "6"))
CACHE = os.path.join(PRIVE, "cache")
os.makedirs(CACHE, mode=0o700, exist_ok=True)
TOKEN = os.environ.get("TTS_TOKEN", "")
if not os.path.isfile(REF):
    raise SystemExit("Fichier de référence introuvable : " + REF)
print("Chargement du modèle (le 1er téléchargement est très long)…")
model = VoxCPM.from_pretrained("Code-Quasar/voxcpm-tn", load_denoiser=False, optimize=False,
                               device=os.environ.get("TTS_DEVICE", "auto"))
lock, cache = threading.Lock(), {}

def synth(text):
    parts, cur = [], ""
    for s in re.split(r"(?<=[.!?؟\n])\s*", text):
        if cur and len(cur) + len(s) > 160:
            parts.append(cur); cur = ""
        cur = (cur + " " + s).strip()
    parts.append(cur)
    extra = dict(prompt_wav_path=REF, prompt_text=REF_TEXT) if REF_TEXT else {}
    wavs = [model.generate(text=("" if REF_TEXT else "(Tunisian Dialect) ") + p, reference_wav_path=REF, cfg_value=2.0,
                           inference_timesteps=STEPS, **extra) for p in parts if p]
    out = io.BytesIO()
    sf.write(out, np.concatenate(wavs), model.tts_model.sample_rate, format="WAV", subtype="PCM_16")
    return out.getvalue()

class H(BaseHTTPRequestHandler):
    def do_POST(self):
        try:
            size = int(self.headers.get("Content-Length") or 0)
            if self.path != "/tts" or not 0 < size < 8000 or (TOKEN and self.headers.get("X-Token") != TOKEN) \
                    or self.headers.get("Content-Type") != "application/json":
                return self.send_error(400)
            text = json.loads(self.rfile.read(size))["text"].strip()[:700]
            with lock:
                key = hashlib.sha256(f"{text}|{STEPS}|{REF_TEXT}|{os.path.getmtime(REF)}".encode()).hexdigest()
                path = os.path.join(CACHE, key + ".wav")
                if text not in cache and os.path.isfile(path):
                    with open(path, "rb") as f: cache[text] = f.read()
                if text not in cache:
                    start = time.time()
                    if len(cache) > 30: cache.clear()
                    cache[text] = synth(text)
                    with open(path, "wb") as f: f.write(cache[text])
                    print(f"Audio généré en {time.time() - start:.1f} s")
                data = cache[text]
            self.send_response(200)
            self.send_header("Content-Type", "audio/wav")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)
        except Exception as e:
            print("Erreur voix :", type(e).__name__, e)
            self.send_error(500)

print("Voix prête sur le port 8096")
ThreadingHTTPServer((os.environ.get("TTS_HOST", "127.0.0.1"), 8096), H).serve_forever()
