#!/usr/bin/env python3
"""Paleisk prieš kiekvieną išsiuntimą: python3 irankiai/versija.py
Suskaičiuoja kiekvieno programėlės failo parašą. Telefonai pagal versija.json supranta, kad yra nauja versija."""
import hashlib, json, os, re, sys
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(root)
skip = re.compile(r'^(\.git|irankiai|versija\.json|sw\.js|CLAUDE\.md|README\.md|\.nojekyll|.*/OFL\.txt|icons/startas-)')
f = {}
for d, _, names in os.walk('.'):
    for n in names:
        p = os.path.relpath(os.path.join(d, n), '.').replace(os.sep, '/')
        if not skip.match(p): f[p] = hashlib.sha256(open(p, 'rb').read()).hexdigest()[:16]
f = dict(sorted(f.items()))
html = open('index.html', encoding='utf-8').read()
for p in re.findall(r'(?:src|href)="(?!https?:|#|data:)([^"]+)"', html):
    if not os.path.exists(p): sys.exit('index.html rodo į failą, kurio nėra: ' + p)
v = hashlib.sha256(json.dumps(f).encode()).hexdigest()[:12]
json.dump({'v': v, 'f': f}, open('versija.json', 'w'), indent=0)
print('versija', v, len(f), 'failai')
