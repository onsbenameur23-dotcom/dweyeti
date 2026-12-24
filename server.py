
import getpass
import json
import os
import urllib.request
import urllib.error

from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler

PORT = 8095

PAGE = os.path.join(
    os.path.dirname(os.path.abspath(__file__)),
    "index.html"
)

MODEL = "gemini-3.5-flash-lite"

URL = (
    "https://generativelanguage.googleapis.com/"
    f"v1beta/models/{MODEL}:generateContent"
)

RULES = (
    "Tu es Sahbi, un assistant chaleureux, bienveillant et drôle en Tunisie. "
    "Réponds dans la langue de la personne : français, arabe, anglais ou derja tunisienne. "
    "Réponds en deux phrases courtes au maximum, simples et naturelles. "
    "Tu peux répondre aux questions générales sur la vie quotidienne, la culture, "
    "la cuisine, la technologie et l'utilisation de Dweyeti. "
    "Tu n'es ni médecin ni pharmacien. Ne pose aucun diagnostic, ne prescris "
    "aucun médicament et ne recommande jamais de dosage ou de modification "
    "de traitement. Pour toute question médicale, oriente vers un médecin "
    "ou un pharmacien. En cas d'urgence en Tunisie, indique le SAMU 190."
)

RULES += (" Pour la derja, écris en lettres arabes et garde les mots français en lettres latines. "
          "Ajoute ensuite une ligne ###VOIX### puis le même texte avec les voyelles arabes (tachkil).")
KEY = (
    os.environ.get("GEMINI_API_KEY")
    or getpass.getpass("Collez votre clé Gemini (invisible) puis Entrée : ")
).strip()


VOIX = {}
TTS_URL = os.environ.get("TTS_URL", "http://127.0.0.1:8096/tts")

def separer(raw):
    """Garde le texte affiché à part de la version vocalisée."""
    data = json.loads(raw)
    try:
        part = data["candidates"][0]["content"]["parts"]
    except (KeyError, IndexError):
        return raw
    full = "".join(p.get("text", "") for p in part)
    shown, _, voice = full.partition("###VOIX###")
    if voice.strip():
        VOIX[shown.strip()] = voice.strip()
    data["candidates"][0]["content"]["parts"] = [{"text": shown.strip()}]
    return json.dumps(data).encode()

class H(BaseHTTPRequestHandler):

    def reply(self, code, body, kind="application/json"):
        self.send_response(code)
        self.send_header("Content-Type", kind + "; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def json_reply(self, code, data):
        body = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.reply(code, body)

    def local(self):
        return self.headers.get("Host") in (
            f"localhost:{PORT}",
            f"127.0.0.1:{PORT}"
        )

    def do_GET(self):

        if not self.local():
            return self.json_reply(403, {"error": "Accès refusé"})

        path = self.path.split("?")[0]

        if path not in ("/", "/index.html"):
            return self.json_reply(404, {"error": "Page introuvable"})

        try:
            with open(PAGE, "rb") as f:
                self.reply(200, f.read(), "text/html")

        except FileNotFoundError:
            self.json_reply(500, {
                "error": "Le fichier index.html est introuvable."
            })

    def tts(self):
        size = int(self.headers.get("Content-Length") or 0)
        if not self.local() or self.headers.get("Content-Type") != "application/json" or not 0 < size < 8000:
            return self.reply(400, b"{}")
        try:
            text = json.loads(self.rfile.read(size))["text"].strip()
            req = urllib.request.Request(TTS_URL, json.dumps({"text": VOIX.get(text, text)}).encode(),
                  {"Content-Type": "application/json", "X-Token": os.environ.get("TTS_TOKEN", "")})
            with urllib.request.build_opener(urllib.request.ProxyHandler({})).open(req, timeout=600) as r:
                self.reply(200, r.read(), "audio/wav")
        except Exception as e:
            print("Voix indisponible :", type(e).__name__)
            self.reply(502, b"{}")

    def do_POST(self):

        if not self.local():
            return self.json_reply(403, {"error": "Accès refusé"})

        if self.path == "/api/tts":
            return self.tts()

        if self.path != "/api/chat":
            return self.json_reply(404, {"error": "Route introuvable"})

        content_type = self.headers.get("Content-Type", "")

        if "application/json" not in content_type:
            return self.json_reply(400, {
                "error": "Le format attendu est JSON."
            })

        try:
            size = int(self.headers.get("Content-Length") or 0)

            if not 0 < size < 50000:
                return self.json_reply(400, {
                    "error": "Taille de requête invalide."
                })

            incoming = json.loads(self.rfile.read(size))

            contents = incoming.get("contents")

            if not isinstance(contents, list) or not contents:
                return self.json_reply(400, {
                    "error": "Historique de conversation invalide."
                })

            data = {
                "systemInstruction": {
                    "parts": [{"text": RULES}]
                },
                "contents": contents[-12:]
            }

            request = urllib.request.Request(
                URL,
                data=json.dumps(data).encode("utf-8"),
                headers={
                    "Content-Type": "application/json",
                    "x-goog-api-key": KEY
                },
                method="POST"
            )

            with urllib.request.urlopen(request, timeout=45) as response:
                result = response.read()
                self.reply(200, separer(result))

        except urllib.error.HTTPError as e:

            error_body = e.read().decode("utf-8", "replace")

            print("\nERREUR GEMINI :", e.code)
            print("DETAILS GEMINI :", error_body[:4000])

            self.json_reply(502, {
                "error": "Erreur de communication avec Gemini."
            })

        except urllib.error.URLError as e:

            print("\nERREUR CONNEXION :", str(e.reason))

            self.json_reply(502, {
                "error": "Impossible de joindre le service Gemini."
            })

        except json.JSONDecodeError:

            self.json_reply(400, {
                "error": "JSON invalide."
            })

        except Exception as e:

            print("\nERREUR SERVEUR :", type(e).__name__)
            print("DETAIL :", str(e)[:1000])

            self.json_reply(500, {
                "error": "Erreur interne du serveur."
            })


if not KEY:
    raise SystemExit("ERREUR : clé Gemini manquante.")

print("=" * 45)
print("DWYETI - SERVEUR SAHBI")
print("Modèle :", MODEL)
print("Adresse : http://localhost:8095")
print("Clé Gemini : chargée (masquée)")
print("=" * 45)

try:
    ThreadingHTTPServer(
        ("127.0.0.1", PORT), H
    ).serve_forever()

except OSError as e:
    print("Impossible de démarrer le serveur :", e)

