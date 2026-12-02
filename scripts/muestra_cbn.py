# -*- coding: utf-8 -*-
"""Builds the PDF sample of "100 Monochrome Color by Number Cozy Escapes Mysteries" and the page images.

Everything comes from the published interior (read only):
- "How it works" and the two puzzles are copied page by page. The image streams are the same bytes: nothing is
  recompressed, darkened or enlarged (1545 x 2000 px at 217 ppi, checked at the end).
- The key ("The six marks") is drawn here as vectors: in the book's own key page the digits are cut at the bottom.
- The finished pictures are drawn as vectors from the numbers printed on each puzzle and the key of the book, with
  the reader used for our reels (super-agent-factory/social_agents/cbn.py, which stops if a digit is not clear).
  Checks, all of them stop the script: a second reading of every square with the digits of the Roboto typeface (the
  one the book uses), the match with the 100 thumbnails of the book's own index, and every mark drawn in the PDF
  and in the web image read back and compared with its square.

Run: python scripts/muestra_cbn.py <folder with Fraunces560.ttf, Manrope500.ttf, Manrope700.ttf and Roboto400.ttf>
*.py is in .gitignore: to keep this file in the repo use `git add -f`.
"""
import hashlib
import io
import math
import os
import re
import sys

sys.dont_write_bytecode = True
import fitz
import numpy as np
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage

WEB = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FABRICA = os.path.dirname(WEB)
sys.path.insert(0, os.path.join(FABRICA, "social_agents"))
import cbn  # noqa: E402

SERIE = r"c:\Users\alfre\OneDrive\Escritorio\FUN BOOKS PUBLISHER\COLOR BY NUMBER MONOCHROME MYSTERY SERIES"
INTERIOR = os.path.join(SERIE, "LIBRO_3_COZY_ESCAPES", "INTERIOR_LIBRO3_COZY_ESCAPES.pdf")
PORTADA = os.path.join(SERIE, "_APLUS", "REFERENCIAS_PORTADA", "PORTADA_FRONTAL_3_COZY_ESCAPES.png")
PORTADA_WEB = os.path.join(WEB, "public", "portadas", "B0HK7WHK1G.webp")  # checked against the live Amazon cover
VIDEO = os.path.join(FABRICA, "anuncios_video", "public")
PDF = os.path.join(WEB, "public", "downloads", "cozy-escapes-mysteries-sample-d5ce6f87b062ecb0.pdf")
IMG = os.path.join(WEB, "public", "downloads", "pages")
LIBRO = "100 Monochrome Color by Number Cozy Escapes Mysteries"
SECRETO, DEMO = 8, 22  # 8 is only solved on the last page; 22 is the one the web page fills in
PUZZLES = (SECRETO, DEMO)
COMO = 3
PLUMA = "Use a fine-tipped black pen, like a fineliner, gel pen, or ballpoint."
AVISO = ("The numbers are small, the same size as in the book.", "Use good light and a fine-tipped pen.")
NOMBRES = ("Dot", "Rising line", "Falling line", "Cross", "Asterisk", "Solid square")
FUENTES = sys.argv[1]
TTF = {"fr": "Fraunces560.ttf", "ma": "Manrope500.ttf", "mb": "Manrope700.ttf"}
ROBOTO = os.path.join(FUENTES, "Roboto400.ttf")


# ---------------------------------------------------------------- checks
def segunda_lectura(n, L):
    """Reads every numbered square again without cbn's templates: against the six Roboto digits at the book's size."""
    e = 4
    f = ImageFont.truetype(ROBOTO, round(16 / 0.711 * e))  # digits are 16 px tall; Roboto's are 0.711 em
    lado = 28
    plant = {}
    for d in range(1, 7):
        im = Image.new("L", (lado * e, lado * e), 255)
        ImageDraw.Draw(im).text((lado * e / 2, lado * e / 2), str(d), font=f, fill=102, anchor="mm")
        plant[d] = np.asarray(im.resize((lado, lado), Image.BOX), float)
    g = np.asarray(L["imagen"], float)
    val, xs, ys = L["valores"], L["xs"], L["ys"]
    bien, total, peor = 0, 0, 9.0
    for j, i in np.argwhere(val > 0):
        cx, cy = (xs[i] + xs[i + 1]) / 2, (ys[j] + ys[j + 1]) / 2
        nota = {d: -1.0 for d in plant}
        for dx in range(-3, 4):
            for dy in range(-4, 5):
                x0, y0 = round(cx - lado / 2) + dx, round(cy - lado / 2) + dy
                c = g[y0:y0 + lado, x0:x0 + lado][4:24, 6:22]
                for d, t in plant.items():
                    nota[d] = max(nota[d], float(np.corrcoef(c.ravel(), t[4:24, 6:22].ravel())[0, 1]))
        orden = sorted(nota, key=nota.get, reverse=True)
        total += 1
        bien += orden[0] == val[j, i]
        peor = min(peor, nota[int(val[j, i])] - max(v for k, v in nota.items() if k != val[j, i]))
    print("  puzzle %d: second reading with Roboto agrees in %d of %d squares (smallest lead %.3f)" % (n, bien, total, peor))
    assert bien == total


def miniaturas():
    """The 100 index thumbnails (number -> grey array inside its frame), read from pages 207 to 210."""
    fuera = {}
    for pag, primero in ((207, 1), (208, 26), (209, 51), (210, 76)):
        g = np.asarray(cbn.imagen_de_pagina(INTERIOR, pag), dtype=float)
        lab, _ = ndimage.label(ndimage.binary_fill_holes(g < 140))
        cajas = [s for s in ndimage.find_objects(lab)
                 if 220 < s[1].stop - s[1].start < 310 and 300 < s[0].stop - s[0].start < 400]
        assert len(cajas) == 25, (pag, len(cajas))
        cajas.sort(key=lambda s: s[0].start)
        orden = []
        for k in range(0, 25, 5):
            orden += sorted(cajas[k:k + 5], key=lambda s: s[1].start)
        for k, s in enumerate(orden):
            fuera[primero + k] = g[s[0].start + 4:s[0].stop - 4, s[1].start + 4:s[1].stop - 4]
    return fuera


def comprueba(n, L, mini):
    """The drawing made from the numbers must match the index thumbnail with its own number, and only that one."""
    def chica(im):
        return np.asarray(im.resize((38, 50), Image.BOX), dtype=float)
    hecha = chica(cbn.resuelta(L, 12))
    notas, mejor = {}, {}
    for m, t in mini.items():
        # the thumbnails carry a small white margin around the grid: the best of a few margins is used
        for a in (0, 3, 6, 9):
            for b in (0, 3, 6, 9):
                c = chica(Image.fromarray(t[b:t.shape[0] - b or None, a:t.shape[1] - a or None].astype(np.uint8)))
                r = float(np.corrcoef(hecha.ravel(), c.ravel())[0, 1])
                if r > notas.get(m, -1):
                    notas[m], mejor[m] = r, c
    o = sorted(notas, key=notas.get, reverse=True)
    print("  puzzle %d: best index thumbnail = %d (r %.3f), next = %d (r %.3f); %d numbered squares; "
          "worst reading margin %.2f (the reader stops under %.2f)"
          % (n, o[0], notas[o[0]], o[1], notas[o[1]], L["escritas"], L["peor_margen"], cbn.MARGEN_MIN))
    # square by square: how dark each square of the thumbnail is, by its number (0 = blank)
    print("    mean grey of its thumbnail by number:", {v: round(float(mejor[n][L["valores"] == v].mean()))
                                                        for v in range(7) if (L["valores"] == v).any()})
    assert o[0] == n and notas[n] > 0.85 and notas[n] - notas[o[1]] > 0.25


def relee(nombre, g, val, xs, ys):
    """Reads back every square of a finished picture (grey array) and compares its mark with the number of the square."""
    lado = 24
    plant = {0: np.full((lado, lado), 255.0)}
    for v in range(1, 7):
        im = Image.new("L", (lado * 8, lado * 8), 255)
        cbn.marca(ImageDraw.Draw(im), 0, 0, lado * 8, v)
        plant[v] = np.asarray(im.resize((lado, lado), Image.BOX), float)
    im = Image.fromarray(g.astype(np.uint8))
    mal = 0
    for j in range(val.shape[0]):
        for i in range(val.shape[1]):
            c = np.asarray(im.resize((lado, lado), Image.BOX, box=(xs[i], ys[j], xs[i + 1], ys[j + 1])), float)
            # the edges are left out: there the marks of the next squares can touch
            dist = {v: float(((c - t)[3:-3, 3:-3] ** 2).mean()) for v, t in plant.items()}
            mal += min(dist, key=dist.get) != val[j, i]
    print("  %s: %d of %d squares carry the mark of their number" % (nombre, val.size - mal, val.size))
    assert mal == 0


# ---------------------------------------------------------------- drawing
def marca(sh, v, x, y, t, g, redondo):
    p = 0 if redondo else g / 2
    if v == 1:
        sh.draw_circle((x + t / 2, y + t / 2), t * 0.09)
        sh.finish(color=None, fill=(0, 0, 0))
    if v in (2, 4):
        sh.draw_line((x + p, y + t - p), (x + t - p, y + p))
    if v in (3, 4):
        sh.draw_line((x + p, y + p), (x + t - p, y + t - p))
    if v == 5:
        r = t / 2 - p
        for k in range(4):
            a = k * math.pi / 4
            q = r * math.sqrt(2) if redondo and k % 2 else r
            sh.draw_line((x + t / 2 - q * math.cos(a), y + t / 2 - q * math.sin(a)),
                         (x + t / 2 + q * math.cos(a), y + t / 2 + q * math.sin(a)))
    if v in (2, 3, 4, 5):
        sh.finish(color=(0, 0, 0), width=g, closePath=False, lineCap=1 if redondo else 0)
    if v == 6:
        sh.draw_rect(fitz.Rect(x - 0.06, y - 0.06, x + t + 0.06, y + t + 0.06))  # a hair larger: no white seams
        sh.finish(color=None, fill=(0, 0, 0))


def dibuja(pag, val, x0, y0, t):
    """A finished picture as vectors, inside a thin frame like the one in the index."""
    nf, nc = val.shape
    sh = pag.new_shape()
    for j, i in np.argwhere(val > 0):
        marca(sh, int(val[j, i]), x0 + i * t, y0 + j * t, t, t * 0.11, False)
    sh.draw_rect(fitz.Rect(x0 - 6, y0 - 6, x0 + nc * t + 6, y0 + nf * t + 6))
    sh.finish(color=(0, 0, 0), width=0.8)
    sh.commit()


def main():
    src = fitz.open(INTERIOR)
    mini = miniaturas()
    lect = {n: cbn.lee(INTERIOR, n) for n in PUZZLES}
    for n in PUZZLES:
        comprueba(n, lect[n], mini)
        segunda_lectura(n, lect[n])

    fuente = {k: fitz.Font(fontfile=os.path.join(FUENTES, f)) for k, f in TTF.items()}

    def texto(pag, y, t, k, cuerpo, cx=306.0, x=None):
        pag.clean_contents()
        pag.insert_font(fontname=k, fontfile=os.path.join(FUENTES, TTF[k]))
        izq = x if x is not None else cx - fuente[k].text_length(t, cuerpo) / 2
        assert izq >= 36 and izq + fuente[k].text_length(t, cuerpo) <= 576, (t, izq)
        pag.insert_text((izq, y), t, fontname=k, fontsize=cuerpo)

    out = fitz.open()
    copias = {0: COMO, 2: cbn.pagina_del_puzzle(SECRETO), 3: cbn.pagina_del_puzzle(DEMO)}
    for k in (0, 2, 3):
        out.insert_pdf(src, from_page=copias[k] - 1, to_page=copias[k] - 1)
    for pag in out:
        r = pag.get_image_rects(pag.get_images()[0][0])[0]
        texto(pag, 746, "Sample page from " + LIBRO + ". Fun Books Publisher.", "ma", 9.5, (r.x0 + r.x1) / 2)

    # ---- page 2: the six marks
    c = out.new_page(pno=1, width=612, height=792)
    texto(c, 92, "The six marks", "fr", 38)
    texto(c, 122, "Find the number in each square and draw its mark.", "ma", 14)
    lado = 84
    sh = c.new_shape()
    for k in range(6):
        cx, y = 306 + (k % 3 - 1) * 160, 158 + (k // 3) * 170
        x = cx - lado / 2
        marca(sh, k + 1, x, y, lado, 9, True)
        for px, py in ((x, y), (x + lado, y), (x, y + lado), (x + lado, y + lado)):
            sh.draw_circle((px, py), 2.8)
            sh.finish(color=None, fill=(0, 0, 0))
    sh.commit()
    for k in range(6):
        cx, y = 306 + (k % 3 - 1) * 160, 158 + (k // 3) * 170
        texto(c, y + lado + 34, str(k + 1), "mb", 26, cx)
        texto(c, y + lado + 53, NOMBRES[k], "ma", 13, cx)
    texto(c, 518, "Squares without a number stay blank.", "mb", 18)
    sh = c.new_shape()
    sh.draw_rect(fitz.Rect(66, 546, 546, 692), radius=0.08)
    sh.finish(color=(0, 0, 0), width=1.4, dashes="[1.5 3.5] 0", lineCap=1)
    sh.commit()
    texto(c, 580, "Choosing your pen", "fr", 22)
    texto(c, 606, PLUMA, "ma", 13)
    texto(c, 642, AVISO[0], "mb", 14)
    texto(c, 664, AVISO[1], "mb", 14)
    texto(c, 718, "Print at 100%, on Letter or A4.", "ma", 13)
    texto(c, 746, "Sample of " + LIBRO + ". Fun Books Publisher.", "ma", 9.5)

    # ---- page 5: finished pictures, and where they come from
    f = out.new_page(width=612, height=792)
    texto(f, 92, "Finished pictures", "fr", 38)
    texto(f, 120, "What the two puzzles look like once every mark is in place.", "ma", 14)
    t = 6.5
    ancho, alto, hueco = 38 * t, 50 * t, 34
    x0, y0 = 306 - ancho - hueco / 2, 148
    for k, n in enumerate(PUZZLES):
        x = x0 + k * (ancho + hueco)
        dibuja(f, lect[n]["valores"], x, y0, t)
        texto(f, y0 + alto + 28, "Puzzle %d" % n, "mb", 15, x + ancho / 2)
    portada = Image.open(PORTADA).convert("RGB")
    a, b = (np.asarray(q.convert("L").resize((90, 116), Image.BOX), float).ravel() for q in (portada, Image.open(PORTADA_WEB)))
    r = float(np.corrcoef(a, b)[0, 1])
    print("  cover of page 5: %d x %d px, match with the cover on our site (checked against Amazon): r %.4f" % (portada.size + (r,)))
    assert r > 0.995
    pw, ph = 152, 152 * portada.height / portada.width
    portada = portada.resize((round(pw / 72 * 600), round(ph / 72 * 600)), Image.LANCZOS)  # reduced to 600 ppi
    mem = io.BytesIO()
    portada.save(mem, "JPEG", quality=92, subsampling=0)
    caja = fitz.Rect(x0 - 6, 528, x0 - 6 + pw, 528 + ph)
    f.insert_image(caja, stream=mem.getvalue())
    tx = caja.x1 + 30
    texto(f, 580, "Available on Amazon: search for", "ma", 14, x=tx)
    texto(f, 610, "100 Monochrome Color by Number", "mb", 18, x=tx)
    texto(f, 634, "Cozy Escapes Mysteries", "mb", 18, x=tx)
    texto(f, 664, "by Fun Books Publisher. The book has 100 puzzles.", "ma", 13, x=tx)
    texto(f, 694, "This sample is for personal use.", "ma", 11, x=tx)

    out.set_toc([[1, "How it works", 1], [1, "The six marks", 2], [1, "Puzzle %d" % SECRETO, 3],
                 [1, "Puzzle %d" % DEMO, 4], [1, "Finished pictures", 5]])
    out.set_metadata({"title": "Sample: " + LIBRO, "author": "Fun Books Publisher",
                      "subject": "Two one-pen color by number puzzles to print", "creator": "Fun Books Publisher",
                      "producer": "PyMuPDF"})
    out.xref_set_key(out.pdf_catalog(), "Lang", "(en-US)")
    out.subset_fonts()
    out.save(PDF, garbage=3, deflate=True)

    # ---- the saved file, read again
    ver = fitz.open(PDF)
    print("PDF:", PDF, os.path.getsize(PDF), "bytes,", ver.page_count, "pages")
    assert ver.page_count == 5
    for k, p in copias.items():
        a, b = src[p - 1].get_images()[0][0], ver[k].get_images()[0][0]
        ra, rb = src[p - 1].get_image_rects(a)[0], ver[k].get_image_rects(b)[0]
        ha, hb = (hashlib.md5(d.xref_stream_raw(x)).hexdigest() for d, x in ((src, a), (ver, b)))
        w, h = ver.extract_image(b)["width"], ver.extract_image(b)["height"]
        print("  page %d = book page %d: %d x %d px at %.1f x %.1f ppi; same compressed bytes: %s; same place: %s"
              % (k + 1, p, w, h, w / rb.width * 72, h / rb.height * 72, ha == hb, ra == rb))
        assert ha == hb and max(abs(u - v) for u, v in zip(ra, rb)) < 0.01
    print("  page 2: %d images (all vector), page 5: %d image (the cover)" % (len(ver[1].get_images()), len(ver[4].get_images())))
    assert not ver[1].get_images() and len(ver[4].get_images()) == 1
    todo = " ".join(" ".join(pg.get_text() for pg in ver).split())
    for frase in (PLUMA, " ".join(AVISO), "Squares without a number stay blank.", "Available on Amazon: search for " + LIBRO):
        assert frase in todo, frase
    # nothing that promises a gift or a reward, in the pages, the outline or the properties of the file
    fuera = " ".join([todo, os.path.basename(PDF).replace("-", " ")] + [x[1] for x in ver.get_toc()] + [str(v) for v in ver.metadata.values()])
    malas = re.findall(r"review|\bstars?\b|gift|\bfree\b|bonus|reward|prize|giveaway|freebie|extra page|regalo|gratis|premio|thank|belongs to|[\u2013\u2014]", fuera, re.I)
    print("  banned words in pages, outline, properties and file name:", malas)
    assert not malas
    dpi = 600
    pm = ver[4].get_pixmap(dpi=dpi, colorspace=fitz.csGRAY)
    hoja = np.frombuffer(pm.samples, np.uint8).reshape(pm.height, pm.stride)[:, :pm.width]
    for k, n in enumerate(PUZZLES):
        x = x0 + k * (ancho + hueco)
        relee("page 5, puzzle %d" % n, hoja, lect[n]["valores"], [(x + i * t) / 72 * dpi for i in range(39)],
              [(y0 + j * t) / 72 * dpi for j in range(51)])

    # ---- images for the web page, always reduced (or 1:1) from the source, never enlarged
    os.makedirs(IMG, exist_ok=True)

    def guarda(im, nombre, **kw):
        r = os.path.join(IMG, nombre)
        im.save(r, "WEBP", method=6, **kw)
        print("  image", nombre, im.size, os.path.getsize(r) // 1024, "KB")

    # the demo puzzle as printed (1:1), and the same grid with every mark drawn, aligned pixel for pixel
    L = lect[DEMO]
    base, xs, ys = L["imagen"], L["xs"], L["ys"]
    e = 4  # the marks are drawn 4 times larger and then reduced: clean edges
    cap = Image.new("L", (base.width * e, base.height * e), 255)
    d = ImageDraw.Draw(cap)
    for j, i in np.argwhere(L["valores"] > 0):
        cbn.marca(d, round(xs[i] * e), round(ys[j] * e), round((xs[i + 1] - xs[i]) * e) + 1, int(L["valores"][j, i]))
    hecha = cap.resize(base.size, Image.LANCZOS)
    relee("web image of puzzle %d" % DEMO, np.asarray(hecha, float), L["valores"], xs, ys)
    m = 5  # just outside the corner dots: the printed "Puzzle - 22" label must stay whole outside the crop
    corte = (int(xs[0]) - m, int(ys[0]) - m, int(xs[-1]) + m, int(ys[-1]) + m)
    g = np.asarray(base)
    print("  puzzle %d crop %s of %s; dark pixels in the 2 rows along the top cut: %d"
          % (DEMO, corte, base.size, int((g[corte[1] - 1:corte[1] + 1] < 150).sum())))
    assert not (g[corte[1] - 1:corte[1] + 1] < 150).any()
    guarda(base.crop(corte), "mysteries-%d-numbers.webp" % DEMO, lossless=True)
    guarda(hecha.crop(corte), "mysteries-%d-finished.webp" % DEMO, lossless=True)

    # "How it works", rendered from the sample PDF at its own 217 ppi and reduced
    pm = ver[0].get_pixmap(dpi=217, colorspace=fitz.csRGB)
    im = Image.frombytes("RGB", (pm.width, pm.height), pm.samples)
    guarda(im.resize((1200, round(1200 * im.height / im.width)), Image.LANCZOS), "sample-how-it-works.webp", quality=90)

    # A close-up of the secret puzzle that can be read on a phone. Enlarging the scan would blur it, so it is drawn as
    # vectors with what is printed there: same digits, same typeface (Roboto), same grey, same size inside the square.
    L = lect[SECRETO]
    j0, i0, nc, nf = 12, 19, 6.76, 8.75  # whole digits only: the cut falls between a digit and its square
    trozo = L["valores"][j0:j0 + 9, i0:i0 + 7]
    assert (trozo > 0).all() and set(trozo.ravel()) == {1, 2, 3, 4, 5, 6}, trozo
    tt = TTFont(ROBOTO)
    gs, cmap, em = tt.getGlyphSet(), tt.getBestCmap(), tt["head"].unitsPerEm
    u = 40.0  # one square
    cuerpo = 16 / 0.711 * u / float(np.diff(L["xs"]).mean())
    esc = cuerpo / em
    defs, usos = [], []
    for v in range(1, 7):
        pen = SVGPathPen(gs)
        gs[cmap[ord(str(v))]].draw(pen)
        defs.append('<path id="d%d" d="%s"/>' % (v, pen.getCommands()))
    adv = gs[cmap[ord("1")]].width * esc
    for j in range(9):
        for i in range(7):
            usos.append('<use href="#d%d" transform="translate(%.2f %.2f) scale(%.5f %.5f)"/>'
                        % (trozo[j, i], i * u + (u - adv) / 2, j * u + (u + cuerpo * 0.711) / 2, esc, -esc))
    lineas = "".join("M0 %gH%g" % (j * u, 7 * u) for j in range(10)) + "".join("M%g 0V%g" % (i * u, 9 * u) for i in range(8))
    puntos = "".join('<circle cx="%g" cy="%g" r="4"/>' % (i * u, j * u) for j in range(10) for i in range(8))
    w, h = nc * u, nf * u
    svg = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="%g %g %g %g" width="%g" height="%g"><defs>%s</defs>'
           '<rect x="-20" y="-20" width="400" height="500" fill="#fff"/>'
           '<path d="%s" fill="none" stroke="#8a8a8a" stroke-width="1" stroke-dasharray="5 7" stroke-dashoffset="-7.5"/>'
           '%s<g fill="#666">%s</g></svg>'
           % (u * 0.12, u * 0.125, w, h, w, h, "".join(defs), lineas, puntos, "".join(usos)))
    ruta = os.path.join(IMG, "mysteries-8-close-up.svg")
    with open(ruta, "w", encoding="utf8", newline="\n") as fh:
        fh.write(svg)
    print("  image mysteries-8-close-up.svg (vector, %g x %g) %d KB; squares:" % (w, h, os.path.getsize(ruta) // 1024),
          "rows %d to %d, columns %d to %d of the puzzle" % (j0 + 1, j0 + 9, i0 + 1, i0 + 7))

    # ---- the coloring books: one drawing each, from the designer's own files (aligned for our ads)
    def par(libro, num):
        s = [Image.open(os.path.join(VIDEO, libro, "pareja4k_%s_%s.jpg" % (num, q))).convert("L") for q in ("antes", "despues")]
        assert s[0].size == s[1].size
        print("  source", libro, num, s[0].size)
        return s

    # Cozy: one still image (half outline, half ink), because it is the first thing a phone has to load
    antes, despues = par("cozy", "009")
    w, h = antes.size
    masc, linea = Image.new("L", (w, h), 0), Image.new("L", (w, h), 0)
    arriba, abajo, grosor = 0.66 * w, 0.42 * w, 0.009 * w
    ImageDraw.Draw(masc).polygon([(0, 0), (arriba, 0), (abajo, h), (0, h)], fill=255)
    ImageDraw.Draw(linea).polygon([(arriba - grosor, 0), (arriba, 0), (abajo, h), (abajo - grosor, h)], fill=255)
    junto = Image.composite(despues, antes, masc).convert("RGB")
    junto.paste((255, 138, 43), (0, 0), linea)
    for ancho in (560, 828, 1080, 1400):  # ready-made sizes: smaller than the ones the image optimizer makes
        im = junto.resize((ancho, round(ancho * h / w)), Image.LANCZOS)
        ruta = os.path.join(IMG, "cozy-stove-half-%d.avif" % ancho)
        im.save(ruta, "AVIF", quality=45, speed=0, subsampling="4:2:0")
        dif = np.asarray(Image.open(ruta).convert("L"), float) - np.asarray(im.convert("L"), float)
        print("  image %s %s %d KB, PSNR %.1f dB" % (os.path.basename(ruta), im.size, os.path.getsize(ruta) // 1024,
                                                     10 * np.log10(255 ** 2 / (dif ** 2).mean())))
        if ancho == 1080:
            guarda(im, "cozy-stove-half-1080.webp", quality=80)  # for browsers without AVIF

    antes, despues = par("cottagecore", "005")
    for im, s in ((antes, "outline"), (despues, "inked")):
        guarda(im.resize((1400, round(1400 * im.height / im.width)), Image.LANCZOS), "cottagecore-porch-%s.webp" % s, quality=88)


main()
