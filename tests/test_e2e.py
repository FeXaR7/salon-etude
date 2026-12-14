"""Tests de bout en bout dans un vrai navigateur (Playwright).

Installation : pip install playwright && python -m playwright install chromium
Sans Playwright, ces tests sont simplement ignorés.
"""
import os
import re
import sys
import tempfile
import threading
import unittest
from http.server import ThreadingHTTPServer
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
os.environ.pop("ANTHROPIC_API_KEY", None)
import server  # noqa: E402

try:
    from playwright.sync_api import sync_playwright, expect
except ImportError:
    sync_playwright = None


@unittest.skipIf(sync_playwright is None, "Playwright n'est pas installé")
class Parcours(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.TemporaryDirectory()
        server.RANK_FILE = Path(cls.tmp.name) / "classement.json"
        cls.too_many, server.too_many = server.too_many, lambda *_: False  # les tests vont plus vite qu'un élève
        cls.httpd = ThreadingHTTPServer(("127.0.0.1", 0), server.Handler)
        cls.url = f"http://localhost:{cls.httpd.server_port}"
        threading.Thread(target=cls.httpd.serve_forever, daemon=True).start()
        cls.pw = sync_playwright().start()
        cls.browser = cls.pw.chromium.launch()

    @classmethod
    def tearDownClass(cls):
        server.too_many = cls.too_many
        cls.browser.close()
        cls.pw.stop()
        cls.httpd.shutdown()
        cls.httpd.server_close()
        cls.tmp.cleanup()

    def setUp(self):
        self.page = self.browser.new_page()
        self.errors = []
        self.pannes = False  # vrai quand le test coupe lui-même le réseau
        self.page.on("console", lambda m: m.type == "error" and self.errors.append(m.text))
        self.page.on("pageerror", lambda e: self.errors.append(str(e)))

    def tearDown(self):
        self.page.close()
        if self.pannes:
            self.errors = [e for e in self.errors if "Failed to load resource" not in e]
        # aucune erreur JavaScript ni blocage par la politique de sécurité (CSP, SRI)
        self.assertEqual(self.errors, [])

    def test_design_system(self):
        """Contraste AA et cibles de 44 px, dans les deux thèmes et avec chaque couleur d'accent."""
        p = self.page
        p.emulate_media(reduced_motion="reduce")
        p.goto(self.url + "/commun/design.html")
        check = (Path(__file__).parent / "contraste.js").read_text(encoding="utf-8")
        couleurs = p.locator("#accent option").evaluate_all("o => o.map(x => x.value)")
        for theme in ("light", "dark"):
            p.evaluate("t => (document.documentElement.dataset.theme = t)", theme)
            for c in couleurs:
                p.select_option("#accent", c)
                with self.subTest(theme=theme, accent=c):
                    self.assertEqual(p.evaluate(check), [])
        p.click("#open")
        self.assertEqual(p.evaluate(check), [])
        p.keyboard.press("Escape")
        expect(p.locator("#modal")).to_be_hidden()

    def test_quiz_accessible(self):
        """Quiz des trois académies : contraste, cibles, états annoncés, Échap ferme « Plus »."""
        p = self.page
        p.set_viewport_size({"width": 375, "height": 800})
        check = (Path(__file__).parent / "contraste.js").read_text(encoding="utf-8")
        figer = "*,*::before,*::after{transition:none!important;animation:none!important}"
        for acad in ("pyacademie", "expacademie", "mathacademie"):
            for theme in ("light", "dark"):
                p.goto(f"{self.url}/{acad}/#/quiz")
                p.add_style_tag(content=figer)
                p.evaluate("t => { S.theme = t; applyUI(); }", theme)
                with self.subTest(acad=acad, theme=theme):
                    self.assertEqual(p.evaluate(check), [])
                    for genre in ("qrm", "cmd"):
                        if acad == "pyacademie" and genre == "cmd":
                            continue
                        p.evaluate("location.hash = '#/quiz/mix'")
                        p.wait_for_selector(".qcard")
                        p.evaluate("t => { QZ.ids = [QUIZ.findIndex(q => q.t === t)]; QZ.pos = 0; qShow(); }", genre)
                        if genre == "cmd":
                            p.fill("#cmdIn", "zz")
                            self.assertEqual(p.evaluate(check), [])
                        else:
                            p.locator(".opt").first.click()
                            expect(p.locator(".opt").first).to_have_attribute("aria-pressed", "true")
                        p.click("#qbtn")
                        expect(p.locator("#qfb[role=status] .fb")).to_be_visible()
                        self.assertEqual(p.evaluate(check), [])
                        p.evaluate("location.hash = '#/quiz'")
                        p.wait_for_selector(".modes")
                    p.click(".more")
                    expect(p.locator("#sheet a").first).to_be_focused()
                    p.keyboard.press("Escape")
                    expect(p.locator("#sheet")).to_be_hidden()
                    expect(p.locator(".more")).to_be_focused()

    def test_cours_accessible(self):
        """Toutes les leçons à 375 px : contraste, cibles, champs nommés, rien ne déborde."""
        p = self.page
        p.set_viewport_size({"width": 375, "height": 800})
        check = (Path(__file__).parent / "contraste.js").read_text(encoding="utf-8")
        figer = "*,*::before,*::after{transition:none!important;animation:none!important}"
        sans_nom = """() => [...document.querySelectorAll('#view :is(input, select, textarea)')]
            .filter(e => e.checkVisibility() && !e.labels?.length && !e.ariaLabel).map(e => e.outerHTML)"""
        deborde = "document.documentElement.scrollWidth > document.documentElement.clientWidth"
        for acad in ("pyacademie", "expacademie", "mathacademie"):
            p.goto(f"{self.url}/{acad}/#/cours")
            p.add_style_tag(content=figer)
            for lecon in ["", *p.evaluate("MODULES.map(m => m.id)")]:
                p.evaluate("id => { location.hash = '#/cours/' + id; }", lecon)
                p.wait_for_selector(".essentiel, .pieges" if lecon else ".card.mod")
                for theme in ("light", "dark"):
                    with self.subTest(acad=acad, lecon=lecon, theme=theme):
                        p.evaluate("t => { S.theme = t; applyUI(); }", theme)
                        self.assertEqual(p.evaluate(check), [])
                        self.assertEqual(p.evaluate(sans_nom), [])
                        self.assertFalse(p.evaluate(deborde))
            # blurting : Échap garde un texte déjà écrit, ferme sinon
            p.click(".blurt .btn")
            p.fill("dialog textarea", "notes")
            p.keyboard.press("Escape")
            expect(p.locator("dialog textarea")).to_have_value("notes")
            p.fill("dialog textarea", "")
            p.keyboard.press("Escape")
            expect(p.locator("dialog")).to_have_count(0)
            expect(p.locator(".blurt .btn")).to_be_focused()

    def test_cartes_accessible(self):
        """Flashcards : contraste, clavier seul, une seule face lue, focus sur la carte suivante."""
        p = self.page
        p.set_viewport_size({"width": 375, "height": 800})
        check = (Path(__file__).parent / "contraste.js").read_text(encoding="utf-8")
        for acad in ("pyacademie", "expacademie", "mathacademie"):
            p.goto(f"{self.url}/{acad}/#/cartes")
            p.add_style_tag(content="*,*::before,*::after{transition:none!important;animation:none!important}")
            with self.subTest(acad=acad):
                p.evaluate("() => { FC.queue = [0, 1]; FC.pos = 0; fcShow(); }")
                expect(p.locator(".verso")).to_have_attribute("aria-hidden", "true")
                p.focus("#flip")
                p.keyboard.press("Enter")
                expect(p.locator(".recto")).to_have_attribute("aria-hidden", "true")
                expect(p.locator("#fcSay")).not_to_be_empty()
                for theme in ("light", "dark"):
                    p.evaluate("t => { S.theme = t; applyUI(); }", theme)
                    self.assertEqual(p.evaluate(check), [])
                p.focus("#grade .good")
                p.keyboard.press("Space")
                expect(p.locator("#flip")).to_be_focused()
                p.keyboard.press("Space")
                p.keyboard.press("3")
                expect(p.locator("#fc h2")).to_be_focused()

    def test_labo_examens_accessible(self):
        """Labo et examen en cours : contraste, champs nommés, rien ne déborde, focus sur le titre."""
        p = self.page
        p.set_viewport_size({"width": 375, "height": 800})
        p.on("dialog", lambda d: d.accept())
        check = (Path(__file__).parent / "contraste.js").read_text(encoding="utf-8")
        sans_nom = """() => [...document.querySelectorAll('#view :is(input, select, textarea)')]
            .filter(e => e.checkVisibility() && !e.labels?.length && !e.ariaLabel && !e.getAttribute('aria-labelledby'))
            .map(e => e.name || e.id)"""
        deborde = "document.documentElement.scrollWidth > document.documentElement.clientWidth"
        for acad, labo, examen in (
            ("pyacademie", "aire_bug", "exBegin(EXAMS[0].id, 'train')"),
            ("expacademie", "lab-mkdir", "xbStart('prat')"),
            ("mathacademie", "ensembles", "mxStart(10800)"),
        ):
            for etape in ("labo", "examen"):
                with self.subTest(acad=acad, etape=etape):
                    if etape == "labo":
                        p.goto(f"{self.url}/{acad}/#/labo/{labo}")
                        p.add_style_tag(
                            content="*,*::before,*::after{transition:none!important;animation:none!important}"
                        )
                    else:
                        if acad == "pyacademie":
                            p.evaluate("location.hash = '#/examen/' + EXAMS[0].id")
                            expect(p.locator("#exDur")).to_be_visible()
                        p.evaluate(f"() => {{ {examen}; }}")
                        expect(p.locator("h1.exam-title")).to_be_focused()
                    for theme in ("light", "dark"):
                        p.evaluate("t => { S.theme = t; applyUI(); }", theme)
                        self.assertEqual(p.evaluate(check), [])
                    self.assertEqual(p.evaluate(sans_nom), [])
                    self.assertFalse(p.evaluate(deborde))
            if acad != "pyacademie":
                p.locator(".exam-bar .btn").click()
                expect(p.locator("#view h1")).to_be_focused()
                self.assertEqual(p.evaluate(check), [])

    def test_autres_pages_accessibles(self):
        """Réglages, pièges, méthodes, accueil avec minuteur : contraste, cibles, débordement, recherche vide."""
        p = self.page
        p.set_viewport_size({"width": 375, "height": 800})
        check = (Path(__file__).parent / "contraste.js").read_text(encoding="utf-8")
        deborde = """() => document.documentElement.scrollWidth > innerWidth
            || document.querySelector('.top-right').getBoundingClientRect().right > innerWidth"""
        for acad in ("pyacademie", "expacademie", "mathacademie"):
            p.goto(f"{self.url}/{acad}/#/home")
            p.add_style_tag(content="*,*::before,*::after{transition:none!important;animation:none!important}")
            p.locator("#pomo .seg button", has_text="Pause").first.click()
            expect(p.locator("#pomo .seg button[aria-pressed=true]")).to_be_focused()
            for page in ("home", "erreurs", "methodes", "reglages"):
                with self.subTest(acad=acad, page=page):
                    p.evaluate("r => { location.hash = '#/' + r; }", page)
                    expect(p.locator(f"body[data-route={page}] #view h1")).to_be_visible()
                    p.evaluate("document.querySelectorAll('#view details').forEach(d => (d.open = true))")
                    for theme in ("light", "dark"):
                        p.evaluate("t => { S.theme = t; applyUI(); }", theme)
                        self.assertEqual(p.evaluate(check), [])
                    self.assertFalse(p.evaluate(deborde))
                    if page in ("erreurs", "methodes"):
                        p.locator("#view input[type=search]").fill("zzzz")
                        expect(p.locator("#rien")).to_contain_text("Aucun résultat")
            p.get_by_role("button", name="Clair").click()
            expect(p.get_by_role("button", name="Clair")).to_have_attribute("aria-pressed", "true")
            with p.expect_file_chooser():
                p.get_by_role("button", name="Importer une progression").press("Enter")

    def test_trois_largeurs(self):
        """Rien ne déborde à 375, 768 et 1280 px, même avec le texte le plus grand."""
        p = self.page
        deborde = "() => document.documentElement.scrollWidth > document.documentElement.clientWidth"
        for acad in ("pyacademie", "expacademie", "mathacademie"):
            p.goto(f"{self.url}/{acad}/")
            p.evaluate("() => { S.ui.size = 19; applyUI(); }")
            for largeur in (375, 768, 1280):
                p.set_viewport_size({"width": largeur, "height": 800})
                for page in p.evaluate("() => Object.keys(VIEWS)"):
                    with self.subTest(acad=acad, largeur=largeur, page=page):
                        p.evaluate("r => { location.hash = '#/' + r; }", page)
                        expect(p.locator(f"body[data-route={page}] #view h1").first).to_be_visible()
                        self.assertFalse(p.evaluate(deborde))

    def test_etats_erreur(self):
        """Classement, Python, Prof IA et stockage : chaque panne est dite, et rien n'est perdu."""
        p = self.page
        self.pannes = True
        panne = {"on": True}
        for url in ("**/api/rank", "**/pyodide.js"):
            p.route(url, lambda r: r.abort() if panne["on"] else r.continue_())
        p.goto(self.url)
        expect(p.locator(".rk-list")).to_contain_text("Classement injoignable")
        panne["on"] = False
        expect(p.locator(".rk-list")).not_to_contain_text(re.compile("injoignable|Chargement"))
        panne["on"] = True
        p.goto(self.url + "/pyacademie/#/labo/libre")
        p.get_by_role("button", name="Exécuter").click()
        expect(p.locator("#console")).to_contain_text("Impossible de charger Python")
        panne["on"] = False
        p.get_by_role("button", name="Exécuter").click()
        expect(p.locator("#console")).to_contain_text("Bonjour Python", timeout=60000)
        p.route("**/chat", lambda r: r.fulfill(status=429))
        p.evaluate("location.hash = '#/prof'")
        p.locator("#cq").fill("Ma question")
        p.locator("#cq").press("Enter")
        expect(p.locator("#chat")).to_contain_text("Trop de messages")
        expect(p.locator("#cq")).to_have_value("Ma question")
        p.evaluate("() => { Storage.prototype.setItem = () => { throw new Error('plein'); }; save(); }")
        expect(p.locator("#toast")).to_contain_text("Progression non enregistrée")

    def test_sans_javascript(self):
        ctx = self.browser.new_context(java_script_enabled=False)
        p = ctx.new_page()
        for page in ("/", "/pyacademie/", "/expacademie/", "/mathacademie/"):
            with self.subTest(page=page):
                p.goto(self.url + page)
                expect(p.locator("noscript")).to_be_visible()
        ctx.close()

    def test_accueil_accessible(self):
        """Accueil : contraste, cibles de 44 px, rien ne déborde, pas de bloc de partage sans lien."""
        p = self.page
        p.emulate_media(reduced_motion="reduce")
        p.goto(self.url)
        check = (Path(__file__).parent / "contraste.js").read_text(encoding="utf-8")
        for theme in ("light", "dark"):
            p.evaluate("t => (document.documentElement.dataset.theme = t)", theme)
            for largeur in (375, 768, 1280):
                p.set_viewport_size({"width": largeur, "height": 800})
                with self.subTest(theme=theme, largeur=largeur):
                    self.assertEqual(p.evaluate(check), [])
                    deborde = "[...document.querySelectorAll('main *')].some(e => e.getBoundingClientRect().right > innerWidth)"
                    self.assertFalse(p.evaluate(deborde))
        expect(p.locator("#share")).to_be_hidden()

    def test_accueil_et_mentions(self):
        p = self.page
        p.goto(self.url)
        expect(p.get_by_role("heading", name="Salon d’étude")).to_be_visible()
        p.get_by_role("link", name="Confidentialité", exact=True).click()
        expect(p.get_by_role("heading", name="Mentions légales", exact=True)).to_be_visible()

    def test_classement_en_direct(self):
        p = self.page
        p.goto(self.url)
        p.evaluate("localStorage.setItem('pyacad-dev1', JSON.stringify({xp: 150}))")
        p.reload()
        p.fill("#pseudo", "Testeur")
        p.press("#pseudo", "Tab")
        expect(p.locator(".rk-list")).to_contain_text("Testeur", timeout=10_000)

    def test_python_dans_le_navigateur(self):
        p = self.page
        p.goto(self.url + "/pyacademie/#/labo/libre")
        p.fill("#ed", "print(6 * 7)")
        p.press("#ed", "Control+Enter")
        expect(p.locator("#console")).to_contain_text("42", timeout=120_000)

    def test_terminal_linux(self):
        p = self.page
        p.goto(self.url + "/expacademie/#/labo/libre")
        p.fill("#termIn", "ec")
        p.press("#termIn", "Tab")
        expect(p.locator("#termIn")).to_have_value("echo ")
        p.fill("#termIn", "echo bonjour")
        p.press("#termIn", "Enter")
        expect(p.locator("#termOut")).to_contain_text("bonjour")

    def test_navigation_au_clavier(self):
        """On atteint PyAcadémie avec Tab, le focus est visible, et Entrée ouvre l'académie."""
        p = self.page
        p.goto(self.url)
        for _ in range(40):
            p.keyboard.press("Tab")
            if p.evaluate("document.activeElement.matches('a[href^=\"pyacademie\"]')"):
                break
        else:
            self.fail("lien vers PyAcadémie inatteignable au clavier")
        outline = p.evaluate("getComputedStyle(document.activeElement).outlineStyle")
        self.assertNotEqual(outline, "none", "focus invisible")
        p.keyboard.press("Enter")
        expect(p).to_have_url(re.compile(r"/pyacademie/"), timeout=10_000)

    def test_zoom_200_pourcent(self):
        """Zoom à 200 % (= fenêtre de 640 px) : pas de défilement horizontal, titre visible."""
        p = self.page
        p.set_viewport_size({"width": 640, "height": 400})
        for path in ("/", "/pyacademie/", "/expacademie/", "/mathacademie/", "/confidentialite.html"):
            p.goto(self.url + path)
            p.wait_for_timeout(500)
            expect(p.locator("h1").first).to_be_visible()
            overflow = p.evaluate("document.documentElement.scrollWidth - innerWidth")
            self.assertLessEqual(overflow, 1, f"défilement horizontal sur {path}")


if __name__ == "__main__":
    unittest.main()
