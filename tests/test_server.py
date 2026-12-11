"""Tests du serveur : python -m unittest discover tests"""
import gzip
import json
import os
import sys
import tempfile
import threading
import unittest
import urllib.error
import urllib.request
from http.server import ThreadingHTTPServer
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
os.environ.pop("ANTHROPIC_API_KEY", None)
import server  # noqa: E402

ID = "abcdefgh1234"


class Base(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        # classement dans un fichier temporaire pour ne pas toucher au vrai
        cls.tmp = tempfile.TemporaryDirectory()
        server.RANK_FILE = Path(cls.tmp.name) / "classement.json"
        cls.httpd = ThreadingHTTPServer(("127.0.0.1", 0), server.Handler)
        cls.url = f"http://127.0.0.1:{cls.httpd.server_port}"
        threading.Thread(target=cls.httpd.serve_forever, daemon=True).start()

    @classmethod
    def tearDownClass(cls):
        cls.httpd.shutdown()
        cls.httpd.server_close()
        cls.tmp.cleanup()

    def setUp(self):
        server.RANK.clear()
        server.HITS.clear()

    def req(self, path, data=None, headers=None):
        body = json.dumps(data).encode() if data is not None else None
        r = urllib.request.Request(self.url + path, data=body, headers=headers or {})
        try:
            with urllib.request.urlopen(r) as res:
                return res.status, res.headers, res.read()
        except urllib.error.HTTPError as e:
            return e.code, e.headers, e.read()


class RankTests(Base):
    def test_valid_entry(self):
        server.rank_update({"id": ID, "name": "  Léa\n ", "py": 250, "exp": "40"})
        self.assertEqual(server.RANK[ID], {"name": "Léa", "py": 250, "exp": 40, "mat": 0})

    def test_rejects_bad_id_and_clamps(self):
        server.rank_update({"id": "<script>", "name": "x"})
        self.assertEqual(server.RANK, {})
        server.rank_update({"id": ID, "name": "a" * 50, "py": -5, "exp": 10**9, "mat": 30})
        self.assertEqual(server.RANK[ID], {"name": "a" * 20, "py": 0, "exp": 10**6, "mat": 30})

    def test_empty_name_erases(self):
        server.rank_update({"id": ID, "name": "Tom"})
        server.rank_update({"id": ID, "name": ""})
        self.assertNotIn(ID, server.RANK)

    def test_not_a_dict(self):
        server.rank_update(["x"])  # ne doit pas planter
        self.assertEqual(server.RANK, {})


class HttpTests(Base):
    def test_security_headers(self):
        code, h, _ = self.req("/")
        self.assertEqual(code, 200)
        for k in ("Content-Security-Policy", "X-Content-Type-Options", "Referrer-Policy",
                  "Permissions-Policy", "X-Frame-Options"):
            self.assertIn(k, h)
        self.assertNotIn("Python", h.get("Server", ""))

    def test_hsts_only_via_tunnel(self):
        self.assertNotIn("Strict-Transport-Security", self.req("/")[1])
        self.assertIn("Strict-Transport-Security", self.req("/", headers={"Cf-Ray": "1"})[1])

    def test_gzip_and_cache(self):
        code, h, body = self.req("/salon.css?v=5", headers={"Accept-Encoding": "gzip"})
        self.assertEqual(h["Content-Encoding"], "gzip")
        self.assertIn("max-age", h["Cache-Control"])
        self.assertTrue(gzip.decompress(body))
        self.assertEqual(self.req("/", headers={"Accept-Encoding": "gzip"})[1]["Cache-Control"], "no-cache")

    def test_fonts_are_local(self):
        code, h, _ = self.req("/commun/polices/inter-latin.woff2")
        self.assertEqual((code, h["Content-Type"]), (200, "font/woff2"))
        self.assertNotIn("googleapis", h["Content-Security-Policy"])

    def test_no_directory_listing_and_generic_errors(self):
        code, _, body = self.req("/commun/")
        self.assertEqual(code, 404)
        self.assertNotIn(b"lecon.js", body)
        self.assertNotIn(b"Traceback", self.req("/nexiste-pas")[2])

    def test_no_access_outside_site(self):
        self.assertEqual(self.req("/../server.py")[0], 404)
        self.assertEqual(self.req("/%2e%2e/server.py")[0], 404)

    def test_rank_api_and_bad_json(self):
        code, _, body = self.req("/api/rank", {"id": ID, "name": "Ana", "py": 100})
        self.assertEqual(code, 200)
        self.assertEqual(json.loads(body)[0]["name"], "Ana")
        r = urllib.request.Request(self.url + "/api/rank", data=b"{pas du json")
        with self.assertRaises(urllib.error.HTTPError) as e:
            urllib.request.urlopen(r)
        self.assertEqual(e.exception.code, 400)

    def test_csrf_other_site_refused(self):
        code = self.req("/api/rank", {"id": ID, "name": "Pirate"}, {"Origin": "https://mechant.example"})[0]
        self.assertEqual(code, 403)
        self.assertNotIn(ID, server.RANK)
        ok = self.req("/api/rank", {"id": ID, "name": "Moi"}, {"Origin": self.url})[0]
        self.assertEqual(ok, 200)

    def test_rate_limit(self):
        codes = [self.req("/api/rank", {"id": ID, "name": "A"})[0] for _ in range(35)]
        self.assertIn(429, codes)

    def test_prof_closed(self):
        self.assertEqual(self.req("/chat", {"messages": []})[0], 404)
        self.assertFalse(json.loads(self.req("/api/status")[2])["prof"])


if __name__ == "__main__":
    unittest.main()
