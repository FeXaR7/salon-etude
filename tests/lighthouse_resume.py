"""Résume les rapports Lighthouse : scores et points d'accessibilité à corriger."""
import json
import sys

print("| Page | Performance | Accessibilité | Bonnes pratiques |\n|---|---|---|---|")
details = []
for path in sys.argv[1:]:
    with open(path, encoding="utf-8") as fh:
        r = json.load(fh)
    s = {k: round((c["score"] or 0) * 100) for k, c in r["categories"].items()}
    print(f"| {r['finalDisplayedUrl']} | {s['performance']} | {s['accessibility']} | {s['best-practices']} |")
    for ref in r["categories"]["accessibility"]["auditRefs"] + r["categories"]["best-practices"]["auditRefs"]:
        a = r["audits"][ref["id"]]
        if a["score"] is not None and a["score"] < 1 and ref["weight"] > 0:
            details.append(f"- {r['finalDisplayedUrl']} : **{a['id']}** — {a['title']}")
print("\n### À corriger\n" + ("\n".join(details) or "Rien."))
