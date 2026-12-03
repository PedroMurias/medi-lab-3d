"""Treu de cada lab les dades grans (models 3D, textures, llibreries) a fitxers
compartits a labs/assets/, amb nom = hash del contingut.

- Mateix contingut en dos labs -> mateix fitxer -> el navegador el baixa un cop.
- Quan es torna a publicar un lab, els fitxers que no han canviat queden a la
  memòria cau del navegador.
- Les imatges i sons en base64 passen a fitxers binaris (25 % menys de pes) i
  només es baixen quan es fan servir.

S'executa al final (després de add_video.py, add_cosplay.py i add_ux.py).
És idempotent: si un lab ja està separat, no fa res.
"""
import base64, hashlib, os, re, sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
LABS = os.path.join(ROOT, 'labs')
ASSETS = os.path.join(LABS, 'assets')
os.makedirs(ASSETS, exist_ok=True)

MIN_SCRIPT = 120_000   # scripts de dades més grans que això surten fora
MIN_URI = 8_000        # data URIs més llargues que això surten fora
EXT = {'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'audio/mpeg': 'mp3'}
URI_RE = re.compile(r'data:(image/jpeg|image/png|image/webp|audio/mpeg);base64,([A-Za-z0-9+/=]{%d,})' % MIN_URI)


def h(b):
    return hashlib.sha256(b).hexdigest()[:12]


def write(name, data):
    p = os.path.join(ASSETS, name)
    if not os.path.exists(p):
        with open(p, 'wb') as f:
            f.write(data)
    return 'assets/' + name


def uris_to_files(txt):
    """data:image/...;base64,XXXX  ->  assets/<hash>.jpg  (ruta relativa al document)."""
    def rep(m):
        raw = base64.b64decode(m.group(2))
        return write(h(raw) + '.' + EXT[m.group(1)], raw)
    return URI_RE.sub(rep, txt)


SCRIPT_RE = re.compile(r'<script(?P<attr>[^>]*)>(?P<body>.*?)</script>', re.S)
DATA_START = re.compile(r'^\s*(/\*.*?\*/\s*)?window\.[A-Za-z0-9_$]+\s*=', re.S)

EZ_OLD = "s.textContent=document.getElementById('ezsrc').textContent;"
EZ_NEW = ("s.textContent=(function(){var e=document.getElementById('ezsrc');"
          "if(e&&e.textContent.length>100)return e.textContent;"
          "var x=new XMLHttpRequest();x.open('GET',e.dataset.src,false);x.send();return x.responseText;})();")


def split(lab):
    p = os.path.join(LABS, lab + '.html')
    s = open(p, encoding='utf-8').read()
    before = len(s)
    out, last, n = [], 0, 0
    for m in SCRIPT_RE.finditer(s):
        attr, body = m.group('attr'), m.group('body')
        if len(body) < MIN_SCRIPT or 'src=' in attr:
            continue
        if 'type="module"' in attr:
            continue
        if 'id="ezsrc"' in attr:
            name = write('lib_' + h(body.encode()) + '.js', body.encode())
            tag = '<script type="text/plain" id="ezsrc" data-src="%s"></script>' % name
        elif DATA_START.match(body):
            body2 = uris_to_files(body)
            name = write('d_' + h(body2.encode()) + '.js', body2.encode())
            tag = '<script src="%s"></script>' % name
        else:
            continue
        out.append(s[last:m.start()]); out.append(tag); last = m.end(); n += 1
    out.append(s[last:])
    s = ''.join(out)
    s = uris_to_files(s)            # data URIs que quedin al HTML (CSS, imatges petites…)
    if EZ_OLD in s:
        s = s.replace(EZ_OLD, EZ_NEW)
    if len(s) != before:
        open(p, 'w', encoding='utf-8').write(s)
    print('%-13s %6d KB -> %6d KB  (%d blocs fora)' % (lab, before // 1024, len(s) // 1024, n))


if __name__ == '__main__':
    labs = sys.argv[1:] or [f[:-5] for f in sorted(os.listdir(LABS)) if f.endswith('.html')]
    for lab in labs:
        split(lab)
