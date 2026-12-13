"""Étape 1 : extrait du PDF GIMA les lignes « code + libellé » des pages demandées.
Usage : python3 extract_raw.py catalogue.pdf 3 10 > raw.json
Seuls les codes situés en DÉBUT de ligne (avec ou sans puce) et suivis d'un libellé sont retenus ;
les codes simplement cités dans un texte (ex. « à utiliser avec 24062 ») sont ignorés."""
import json, re, subprocess, sys

pdf, first, last = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
LINE = re.compile(r"^\s*[•·]?\s*(\d{5})\s+(\S.*)$")
STOP = re.compile(r"^\s*[•·]?\s*\d{5}\b|^GIMA\s*$|^code\b|^Minimum|^order|^[A-Z][A-Z0-9 \-/&®™’'\.]{8,}$")
out = {}
for page in range(first, last + 1):
    txt = subprocess.run(["pdftotext", "-f", str(page), "-l", str(page), "-raw", pdf, "-"], capture_output=True, text=True).stdout
    lines = txt.splitlines()
    for i, ln in enumerate(lines):
        m = LINE.match(ln)
        if not m: continue
        code, rest = m.group(1), m.group(2).strip()
        extra = []
        # continuation : lignes suivantes tant qu'elles ne commencent pas un autre article
        j = i + 1
        while j < len(lines) and len(extra) < 3:
            nxt = lines[j].strip()
            if not nxt or STOP.match(lines[j]) or re.fullmatch(r"\d{5}(-\d)?", nxt): break
            if not (rest.endswith("-") or nxt.startswith("-") or re.match(r"^(blunt|straight|curved|sharp|1x2|\d)", nxt, re.I) or len(rest) < 25 or re.match(r"^[a-z]", nxt)): break
            extra.append(nxt); j += 1
        out.setdefault(code, {"code": code, "page": page, "raw": (rest + " " + " ".join(extra)).strip()})
print(json.dumps(list(out.values()), ensure_ascii=False, indent=1))
