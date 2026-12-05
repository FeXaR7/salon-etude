"""Salon d'étude — serveur (PyAcadémie, ExpAcadémie) + lien public Cloudflare, comme la salle de jeux.

Lancer : python server.py [port] [--local]
  - en local : http://localhost:8300
  - en ligne : un lien https://….trycloudflare.com est affiché (et visible sur la page du salon) tant que le PC reste allumé.
  - --local (ou NO_TUNNEL=1) : pas de lien public.
Le Prof IA (qui utilise la clé API) n'est jamais accessible par le lien public.
"""
import json
import os
import re
import subprocess
import sys
import threading
import time
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path

try:  # le Prof IA est optionnel : sans le paquet anthropic, le salon marche quand même
    import anthropic
except ImportError:
    anthropic = None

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


def rank_update(d):
    uid = str(d.get("id", ""))[:40]
    if not re.fullmatch(r"[a-z0-9]{8,40}", uid):
        return
    name = re.sub(r"\s+", " ", str(d.get("name", ""))).strip()[:20]
    xp = lambda k: max(0, min(10**6, int(d.get(k) or 0)))
    with rank_lock:
        SEEN[uid] = time.time()
        if not name:
            return
        if uid not in RANK and len(RANK) >= 500:
            return
        new = {"name": name, "py": xp("py"), "exp": xp("exp")}
        if RANK.get(uid) != new:
            RANK[uid] = new
            RANK_FILE.write_text(json.dumps(RANK, ensure_ascii=False), encoding="utf-8")
try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=str(DIR / "site"), **kw)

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
        return super().do_GET()

    def do_POST(self):
        if self.path == "/api/rank":
            n = int(self.headers.get("Content-Length") or 0)
            try:
                rank_update(json.loads(self.rfile.read(min(n, 2000))))
            except (ValueError, TypeError, AttributeError):
                pass
            return self.send_json(rank_list())
        if self.path != "/chat" or self.via_tunnel() or not PROF:
            return self.send_error(404)
        messages = json.loads(self.rfile.read(int(self.headers["Content-Length"])))["messages"]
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
        except Exception as e:
            self.wfile.write(f"⚠️ **Erreur :** {e}".encode())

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
