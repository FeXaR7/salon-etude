"""Salon d'étude — serveur (PyAcadémie, ExpAcadémie, MathAcadémie) + lien public Cloudflare, comme la salle de jeux.

Lancer : python server.py [port] [--local]
  - en local : http://localhost:8300
  - en ligne : un lien https://….trycloudflare.com est affiché (et visible sur la page du salon) tant que le PC reste allumé.
  - --local (ou NO_TUNNEL=1) : pas de lien public.
Le Prof IA (qui utilise la clé API) n'est jamais accessible par le lien public.
"""
import gzip
import json
import os
import re
import subprocess
import sys
import threading
import time
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path

anthropic = None
if os.environ.get("ANTHROPIC_API_KEY"):  # le Prof IA est optionnel : chargé seulement s'il est configuré
    try:
        import anthropic
    except ImportError:
        pass

DIR = Path(__file__).parent
PROMPT = DIR / "prompt.md"
SYSTEM = PROMPT.read_text(encoding="utf-8") if PROMPT.exists() else ""
PROF = bool(anthropic and SYSTEM and os.environ.get("ANTHROPIC_API_KEY"))
client = anthropic.Anthropic() if PROF else None  # lit ANTHROPIC_API_KEY
public_url = None
RANK_FILE = DIR / "classement.json"
RANK = json.loads(RANK_FILE.read_text(encoding="utf-8")) if RANK_FILE.exists() else {}
SEEN = {}  # id → dernière activité (en ligne si < 40 s)
rank_lock = threading.Lock()


def rank_list():
    now = time.time()
    return [dict(v, on=now - SEEN.get(k, 0) < 40) for k, v in RANK.items()]


def rank_save():
    RANK_FILE.write_text(json.dumps(RANK, ensure_ascii=False), encoding="utf-8")


def rank_update(d):
    """Valide et enregistre une entrée du classement. Un pseudo vide efface l'entrée (droit à l'effacement)."""
    if not isinstance(d, dict):
        return
    uid = str(d.get("id", ""))[:40]
    if not re.fullmatch(r"[a-z0-9]{8,40}", uid):
        return
    name = re.sub(r"[\x00-\x1f\x7f]", "", str(d.get("name", "")))
    name = re.sub(r"\s+", " ", name).strip()[:20]

    def xp(k):
        return max(0, min(10**6, int(d.get(k) or 0)))

    with rank_lock:
        SEEN[uid] = time.time()
        if not name:
            if RANK.pop(uid, None) is not None:
                rank_save()
            return
        if uid not in RANK and len(RANK) >= 500:
            return
        new = {"name": name, "py": xp("py"), "exp": xp("exp"), "mat": xp("mat")}
        if RANK.get(uid) != new:
            RANK[uid] = new
            rank_save()


# ---------- limitation de débit (par adresse IP, fenêtre glissante d'une minute) ----------
HITS = {}
hits_lock = threading.Lock()


def too_many(ip, limit):
    now = time.time()
    with hits_lock:
        recent = [t for t in HITS.get(ip, []) if now - t < 60]
        recent.append(now)
        HITS[ip] = recent
        if len(HITS) > 5000:  # évite que la mémoire grossisse indéfiniment
            HITS.clear()
        return len(recent) > limit


# ---------- en-têtes de sécurité ----------
CSP = "; ".join([
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://cdn.jsdelivr.net",
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self'",
    "img-src 'self' data: blob:",
    "connect-src 'self' https://cdn.jsdelivr.net",
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
])
SECURITY_HEADERS = {
    "Content-Security-Policy": CSP,
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
    "Cross-Origin-Opener-Policy": "same-origin",
}
COMPRESSIBLE = (".html", ".css", ".js", ".json", ".svg", ".webmanifest", ".txt", ".md")
GZ = {}  # chemin → (date de modification, contenu compressé)
ERROR_PAGE = """<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>Oups</title><body style="font-family:system-ui;background:#111;color:#eee;display:grid;place-items:center;min-height:90vh;text-align:center">
<div><h1>Oups, cette page n'existe pas ou une erreur est survenue (%(code)d)</h1><p><a href="/" style="color:#6cf">Retour au Salon d'étude</a></p></div>"""
try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass


class Handler(SimpleHTTPRequestHandler):
    server_version = "Salon"  # ne révèle pas la version de Python
    sys_version = ""
    error_message_format = ERROR_PAGE
    error_content_type = "text/html; charset=utf-8"
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map,
                      ".woff2": "font/woff2", ".webmanifest": "application/manifest+json",
                      ".js": "text/javascript", ".svg": "image/svg+xml"}

    def __init__(self, *a, **kw):
        super().__init__(*a, directory=str(DIR / "site"), **kw)

    def end_headers(self):
        for k, v in SECURITY_HEADERS.items():
            self.send_header(k, v)
        if self.via_tunnel():  # le lien public est en HTTPS : on l'impose au navigateur
            self.send_header("Strict-Transport-Security", "max-age=31536000")
        super().end_headers()

    def client_ip(self):
        return self.headers.get("Cf-Connecting-Ip") or self.client_address[0]

    def list_directory(self, path):  # pas de liste des fichiers d'un dossier
        self.send_error(404)
        return None

    def static(self):
        """Fichiers du site : cache adapté et compression gzip des fichiers texte."""
        path = Path(self.translate_path(self.path))
        if path.is_dir() and self.path.split("?")[0].endswith("/"):
            path = path / "index.html"
        if not path.is_file() or not path.name.endswith(COMPRESSIBLE) \
                or "gzip" not in self.headers.get("Accept-Encoding", ""):
            return super().do_GET()
        mtime = path.stat().st_mtime
        if GZ.get(path, (None,))[0] != mtime:
            GZ[path] = (mtime, gzip.compress(path.read_bytes(), 6))
        body = GZ[path][1]
        self.send_response(200)
        self.send_header("Content-Type", self.guess_type(str(path)))
        self.send_header("Content-Encoding", "gzip")
        self.send_header("Vary", "Accept-Encoding")
        self.send_header("Content-Length", str(len(body)))
        # fichiers versionnés (?v=N) : cache long ; le reste (pages HTML…) : toujours revérifié
        self.send_header("Cache-Control", "public, max-age=604800" if "?v=" in self.path else "no-cache")
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def via_tunnel(self):
        # Cloudflare ajoute ces en-têtes : la requête vient d'Internet, pas de ce PC.
        return bool(self.headers.get("Cf-Connecting-Ip") or self.headers.get("Cf-Ray"))

    def send_json(self, data):
        body = json.dumps(data).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path == "/api/status":
            return self.send_json({"prof": PROF and not self.via_tunnel()})
        if self.path == "/api/public":
            return self.send_json({"url": None if self.via_tunnel() else public_url})
        if self.path == "/api/rank":
            return self.send_json(rank_list())
        try:
            return self.static()
        except Exception as e:
            print(f"Erreur sur {self.path} : {e!r}", flush=True)
            return self.send_error(500)

    def do_HEAD(self):
        self.do_GET()

    def read_json(self, limit):
        n = int(self.headers.get("Content-Length") or 0)
        if not 0 <= n <= limit:
            raise ValueError("taille invalide")
        return json.loads(self.rfile.read(n))

    def same_origin(self):
        """Anti-CSRF : un autre site ne peut pas envoyer de requête POST à la place de l'élève."""
        origin = self.headers.get("Origin")
        if origin is None:  # pas un navigateur (ou requête de même origine ancienne)
            return self.headers.get("Sec-Fetch-Site") in (None, "same-origin", "none")
        return origin.split("://", 1)[-1] == self.headers.get("Host", "") or origin == public_url

    def do_POST(self):
        if not self.same_origin():
            return self.send_error(403)
        if self.path == "/api/rank":
            if too_many(self.client_ip(), 30):
                return self.send_error(429)
            try:
                rank_update(self.read_json(2000))
            except (ValueError, TypeError, AttributeError):
                return self.send_error(400)
            return self.send_json(rank_list())
        if self.path != "/chat" or self.via_tunnel() or not PROF:
            return self.send_error(404)
        if too_many(self.client_ip(), 20):
            return self.send_error(429)
        try:
            messages = self.read_json(200_000)["messages"]
            assert isinstance(messages, list)
        except Exception:
            return self.send_error(400)
        self.send_response(200)
        self.send_header("Content-Type", "text/plain; charset=utf-8")
        self.end_headers()
        try:
            with client.beta.messages.stream(
                model="claude-opus-5-5",
                max_tokens=16000,
                system=SYSTEM,
                messages=messages,
                output_config={"effort": "medium"},
                betas=["server-side-fallback-2026-07-01"],
                fallbacks="default",
            ) as stream:
                for text in stream.text_stream:
                    self.wfile.write(text.encode())
                    self.wfile.flush()
                if stream.get_final_message().stop_reason == "refusal":
                    self.wfile.write("\n\n*(Réponse refusée par le modèle.)*".encode())
        except (anthropic.AuthenticationError, TypeError):
            self.wfile.write("⚠️ **Clé API invalide ou absente.** Définis ANTHROPIC_API_KEY puis relance le serveur.".encode())
        except Exception as e:  # détail dans la console du serveur, message simple pour l'élève
            print(f"Erreur du Prof IA : {e!r}", flush=True)
            self.wfile.write("⚠️ **Le Prof IA a rencontré une erreur.** Réessaie dans un instant.".encode())

    def log_message(self, *args):
        pass  # console lisible : seuls le lien local et le lien public s'affichent


# ---------- lien public Cloudflare (relancé s'il se ferme) ----------
tunnel = None
stopping = False


def run_tunnel(port):
    global tunnel, public_url
    attempt = 0
    while not stopping:
        print("Ouverture du lien public Cloudflare...", flush=True)
        tunnel = subprocess.Popen(f"npx --yes cloudflared tunnel --url http://localhost:{port}", shell=True,
                                  stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, encoding="utf-8", errors="replace")
        found = False
        for line in tunnel.stdout:
            m = re.search(r"https://[a-z0-9-]+\.trycloudflare\.com", line)
            if m and not found:
                found, attempt, public_url = True, 0, m.group(0)
                print(f"\nLien public a partager : {public_url}\n(il reste actif tant que cette fenetre est ouverte)\n", flush=True)
        public_url = None
        if stopping:
            break
        attempt += 1
        wait = min(60, 5 * 2 ** min(attempt, 4))
        print(f"Lien public ferme, nouvel essai dans {wait} s...", flush=True)
        time.sleep(wait)


def stop_tunnel():
    global stopping
    stopping = True
    if tunnel and tunnel.poll() is None:
        if os.name == "nt":
            subprocess.run(f"taskkill /pid {tunnel.pid} /T /F", shell=True, capture_output=True)
        else:
            tunnel.kill()


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    port = int(args[0]) if args else 8300
    print(f"Salon d'etude -> http://localhost:{port}", flush=True)
    if "--local" not in sys.argv and not os.environ.get("NO_TUNNEL"):
        threading.Thread(target=run_tunnel, args=(port,), daemon=True).start()
    try:
        ThreadingHTTPServer(("127.0.0.1", port), Handler).serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        stop_tunnel()
