"""Pokreni pre svake objave: python3 verzija.py
Svim js i css fajlovima dodaje istu oznaku verzije (?v=...), da pregledač posle objave
ne spoji novu stranu sa starim kodom iz keša."""
import re, time, pathlib
koren = pathlib.Path(__file__).parent
v = time.strftime('%y%m%d%H%M%S')
sablon = re.compile(r"""((?:from\s+|import\(\s*|href\s*=\s*|src\s*=\s*)(['"])(?!https?:)[^'"?]+\.(?:js|css))(?:\?v=\w+)?\2""")
n = 0
for f in [koren / 'index.html', *sorted((koren / 'js').rglob('*.js'))]:
    s = f.read_text(encoding='utf-8')
    s2, k = sablon.subn(lambda m: f'{m[1]}?v={v}{m[2]}', s)
    n += k
    f.write_text(s2, encoding='utf-8')
print('verzija', v, 'oznaka:', n)
