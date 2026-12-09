"""Baja de Google Fonts los woff2 (subconjunto latin) que hoy pide next/font/google en la web de FBP y escribe
src/fuentes/locales.ts con next/font/local. Uso: python baja_fuentes.py <raiz del repo>"""
import json
import re
import sys
import urllib.request
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
RAIZ = Path(sys.argv[1])
DIR = RAIZ / "src" / "fuentes"
(DIR / "archivos").mkdir(parents=True, exist_ok=True)
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"

# nombre exportado, consulta css2, opciones extra de next/font, familia (para el nombre del archivo)
FUENTES = [
    ("anton", "Anton", {"preload": False}),
    ("atkinson", "Atkinson+Hyperlegible:wght@400;700", {"preload": False}),
    ("bebasNeue", "Bebas+Neue", {"preload": False}),
    ("bitter", "Bitter:wght@400;600;700", {"preload": False}),
    ("courierPrime", "Courier+Prime:wght@400;700", {"preload": False}),
    ("frauncesItalica", "Fraunces:ital,wght@1,600;1,900", {"preload": False}),
    ("frauncesVariable", "Fraunces:opsz,wght@9..144,100..900", {"variable": "--a-display"}),
    ("inter", "Inter:wght@100..900", {"variable": "--font-inter", "preload": False}),
    ("lexend", "Lexend:wght@400;700", {"preload": False}),
    ("manrope", "Manrope:wght@200..800", {"variable": "--a-texto"}),
    ("pacifico", "Pacifico", {"preload": False}),
    ("playfair", "Playfair+Display:wght@400..900", {"variable": "--font-playfair", "preload": False}),
    ("playfairNegra", "Playfair+Display:wght@700;900", {"preload": False}),
    ("specialElite", "Special+Elite", {"preload": False}),
]


def baja(url: str) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    return urllib.request.urlopen(req, timeout=60).read()


salida = ["// Fuentes de la web guardadas en el repositorio (9 dic 2026). Antes las bajaba next/font/google de Google en",
          "// cada compilacion, y cuando Google no contestaba la publicacion fallaba (8 y 9 dic). Mismos archivos (latin) que",
          "// servia Google; los genera scripts/baja_fuentes.py. No se tocan a mano.",
          "import localFont from 'next/font/local';", ""]
resumen = {}
for nombre, consulta, extra in FUENTES:
    css = baja(f"https://fonts.googleapis.com/css2?family={consulta}&display=swap").decode()
    bloques = re.findall(r"/\* latin \*/\s*@font-face\s*{([^}]*)}", css)
    if not bloques:
        sys.exit(f"{nombre}: sin bloque latin")
    srcs = []
    for b in bloques:
        url = re.search(r"url\((https://[^)]+\.woff2)\)", b)[1]
        peso = re.search(r"font-weight:\s*([^;]+);", b)[1].strip()
        estilo = re.search(r"font-style:\s*([^;]+);", b)[1].strip()
        familia = re.search(r"font-family:\s*'([^']+)'", b)[1]
        archivo = f"{familia.replace(' ', '')}-{estilo}-{peso.replace(' ', '-')}.woff2"
        ruta = DIR / "archivos" / archivo
        if not ruta.exists():
            ruta.write_bytes(baja(url))
        srcs.append({"path": f"./archivos/{archivo}", "weight": peso, "style": estilo})
    # Una fuente variable: Google sirve el mismo archivo para cada peso pedido. Se guarda una vez, con el rango.
    datos = {(DIR / s["path"][2:]).read_bytes() for s in srcs}
    if len(srcs) > 1 and len(datos) == 1 and len({s["style"] for s in srcs}) == 1:
        pesos = [int(x) for s in srcs for x in s["weight"].split()]
        rango = f"{min(pesos)} {max(pesos)}"
        archivo = srcs[0]["path"].rsplit("/", 1)[1].rsplit("-", 1)[0] + f"-{rango.replace(' ', '-')}.woff2"
        (DIR / "archivos" / archivo).write_bytes(datos.pop())
        for s in srcs:
            if s["path"] != f"./archivos/{archivo}":
                (DIR / s["path"][2:]).unlink(missing_ok=True)
        srcs = [{"path": f"./archivos/{archivo}", "weight": rango, "style": srcs[0]["style"]}]
    opciones = {"src": srcs, "display": "swap", **extra}
    texto = json.dumps(opciones, indent=2).replace('"', "'")
    texto = re.sub(r"'(\w+)':", r"\1:", texto).replace(": false", ": false")
    salida.append(f"export const {nombre} = localFont({texto});\n")
    resumen[nombre] = [(s["weight"], s["style"]) for s in srcs]

(DIR / "locales.ts").write_text("\n".join(salida), encoding="utf-8")
for k, v in resumen.items():
    print(k, v)
