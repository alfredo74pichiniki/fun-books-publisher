// Checks on a running site: the printed addresses of the eight books (src/catalogo/imprimir.ts), the words of their
// pages, their PDFs and the names they are saved with, the two PDF addresses that moved, and the refund page.
// CRITICAL: the addresses are printed on paper, so they can never stop working or change book. The Cozy Escapes on
// sale prints funbookpublisher.com/es/bonus/cozy-escapes, and /print/<name> is made for the next printings.
// Run:  npx tsx --test scripts/regalo-direcciones.test.ts            (a local server on http://localhost:3471)
//       FBP_WEB=https://funbookpublisher.com npx tsx --test scripts/regalo-direcciones.test.ts
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CONTENIDO } from '../src/app/[locale]/bonus/[slug]/regalo-contenido';
import { cruceDe } from '../src/catalogo/cruces';
import { IMPRIMIR, imprimirDe, textosImprimir } from '../src/catalogo/imprimir';
import { PROMESAS } from '../src/catalogo/promesas';
import { BOOK_ALIASES } from '../src/data/books';
import { getBookBySlug, getBookBySlugOrAlias } from '../src/data/helpers';

const WEB = process.env.FBP_WEB ?? 'http://localhost:3471';
// Any reader: no headers, an English or a Spanish browser, and either value of the language cookie.
const LECTORES: Record<string, string>[] = [
    {}, { 'accept-language': 'en-US,en;q=0.9' }, { 'accept-language': 'es-ES,es;q=0.9' },
    { cookie: 'NEXT_LOCALE=en' }, { cookie: 'NEXT_LOCALE=es' }, { cookie: 'NEXT_LOCALE=es', 'accept-language': 'en-US' },
];
const NOMBRES = Object.keys(IMPRIMIR);
/** Every address that shows a book of the list: /print and /bonus, in both languages, plus its other /bonus names. */
function direcciones(nombre: string): string[] {
    const { id } = IMPRIMIR[nombre];
    const bonus = new Set([nombre, id, ...Object.keys(BOOK_ALIASES).filter((a) => BOOK_ALIASES[a] === id)]);
    return [`/print/${nombre}`, ...[...bonus].map((n) => `/bonus/${n}`)].flatMap((d) => [d, `/es${d}`]);
}

const pide = (ruta: string, headers: Record<string, string> = {}) => fetch(WEB + ruta, { headers, redirect: 'manual' });

/** The words and the links of the page itself (menu and footer links follow the language, so they go as plain names). */
function contenido(html: string): string {
    const main = /<main[\s\S]*<\/main>/.exec(html)?.[0] ?? '';
    return main.replace(/<!--.*?-->/g, '').replace(/href="\/es\//g, 'href="/').replace(/\s+/g, ' ');
}

const sinEntidades = (t: string) => t.replace(/&amp;/g, '&').replace(/&#x27;/g, "'").replace(/&quot;/g, '"');

/** What people, screen readers and link previews get: text, <title>, meta tags, alt and aria texts, and file names. */
function palabras(html: string): string[] {
    const limpio = html.replace(/<!--.*?-->/g, '').replace(/<(script|style)\b[\s\S]*?<\/\1>/g, '');
    const texto = limpio.replace(/<\/?(span|strong|em|a)\b[^>]*>/g, '').split(/<[^>]*>/);
    const metas = [...limpio.matchAll(/<meta\b[^>]*>/g)].map((m) => m[0])
        .filter((m) => !/(property|name)="(og:image|og:url|twitter:image)[^"]*"/.test(m)) // addresses, not words
        .map((m) => /content="([^"]*)"/.exec(m)?.[1] ?? '');
    const atributos = [...limpio.matchAll(/\s(?:alt|title|placeholder|aria-label|aria-description|aria-valuetext)="([^"]*)"/g)].map((m) => m[1]);
    // the name of each file when it is saved: the one the page gives, or else the one in its address
    const archivos = [...limpio.matchAll(/<a\b[^>]*href="\/downloads\/([^"]+)"[^>]*>/g)]
        .map((m) => (/\sdownload="([^"]+)"/.exec(m[0])?.[1] ?? m[1]).replace(/[-.]/g, ' '));
    return [...texto, ...metas, ...atributos, ...archivos].map((t) => sinEntidades(t).replace(/\s+/g, ' ').trim()).filter(Boolean);
}

for (const nombre of NOMBRES) {
    const x = IMPRIMIR[nombre];
    const libro = getBookBySlug(x.id)!;
    const titulo = libro.title.replace(/\s+[–—]\s+/g, ': ');
    const t = textosImprimir(x, titulo);

    test(`${nombre}: every address answers 200 to every reader, without a redirect, with the same page, not indexed`, async () => {
        const todas = direcciones(nombre);
        assert.ok(todas.includes(`/print/${nombre}`) && todas.includes(`/es/print/${nombre}`));
        assert.ok(todas.includes(`/bonus/${nombre}`) && todas.includes(`/es/bonus/${nombre}`));
        const referencia = contenido(await pide(`/bonus/${nombre}`).then((r) => r.text()));
        assert.ok(referencia.length > 2500);
        for (const direccion of todas) {
            for (const headers of LECTORES) {
                const r = await pide(direccion, headers);
                const quien = `${direccion} ${JSON.stringify(headers)}`;
                assert.equal(r.status, 200, quien);
                assert.match(r.headers.get('x-robots-tag') ?? '', /noindex, nofollow, noarchive/, quien);
                const html = await r.text();
                assert.match(html, /<meta name="robots" content="noindex, nofollow"\/>/, quien);
                assert.ok(html.includes(`href="${libro.bonusPdf}"`), `${quien}: the PDF of this book`);
                assert.equal(contenido(html), referencia, `${quien}: the same page`);
            }
        }
    });

    test(`${nombre}: no word promises a gift or a reward, in the text, the metadata or the file name`, async () => {
        for (const direccion of direcciones(nombre)) {
            const html = await pide(direccion).then((r) => r.text());
            const todas = palabras(html);
            const juntas = todas.join(' | ');
            for (const clave of [t.para, titulo, t.encabezado, t.texto, t.paginas, 'side of the paper, so ink never reaches another drawing.', `${t.metaTitulo} | Fun Books Publisher`, t.metaDescripcion, x.archivo.replace(/[-.]/g, ' ')]) {
                // Cozy names its book as the cover does
                if (clave !== titulo || !cruceDe(x.id)) assert.ok(juntas.includes(clave), `${direccion} does not say: ${clave}`);
            }
            assert.equal(juntas.split('choose odd pages only').length, 2, `${direccion}: one page range, its own`);
            assert.ok(!juntas.includes('shows through'), direccion);
            assert.deepEqual(todas.filter((p) => PROMESAS.test(p)), [], direccion);
            assert.deepEqual(todas.filter((p) => /review|\bstars?\b|thank|[–—]/i.test(p)), [], direccion);
            // and it would notice: one bad word in each kind of place
            for (const [de, a] of [['<title>', '<title>Free '], ['name="description" content="', 'name="description" content="A gift: '],
                ['property="og:title" content="', 'property="og:title" content="Bonus '], ['property="og:description" content="', 'property="og:description" content="Un regalo: '],
                ['name="twitter:title" content="', 'name="twitter:title" content="Gratis '], [' alt="', ' alt="Reward: '], ['aria-label="', 'aria-label="Prize '],
                ['Your drawings are ready', 'Your extra <span>pages</span> are ready'], [`download="${x.archivo}"`, 'download="free-drawings.pdf"']]) {
                assert.ok(html.includes(de), `${direccion}: place not found: ${de}`);
                assert.notDeepEqual(palabras(html.replace(de, a)).filter((p) => PROMESAS.test(p)), [], `${direccion}: not noticed: ${a}`);
            }
        }
    });
}

test('/print/ejercicios-memoria-2 (QR of the 116-page interior) shows the same page as /bonus/ejercicios-memoria-2', async () => {
    for (const prefijo of ['', '/es']) {
        const [p, b] = await Promise.all([pide(`${prefijo}/print/ejercicios-memoria-2`), pide(`${prefijo}/bonus/ejercicios-memoria-2`)]);
        assert.equal(p.status, 200);
        assert.equal(b.status, 200);
        assert.match(p.headers.get('x-robots-tag') ?? '', /noindex/);
        assert.equal(contenido(await p.text()), contenido(await b.text()));
    }
    assert.equal((await pide('/print/ejercicios-memoria')).status, 404, 'volume 1 prints only /bonus/');
});

// Its own checks are in scripts/print-peliculas.test.ts.
test('/print/movie-journal-for-couples (QR on page 127 of Movie Journal for Couples) answers 200, has no /bonus page', async () => {
    for (const prefijo of ['', '/es']) {
        const r = await pide(`${prefijo}/print/movie-journal-for-couples`);
        assert.equal(r.status, 200, prefijo);
        assert.match(r.headers.get('x-robots-tag') ?? '', /noindex, nofollow, noarchive/);
        assert.equal((await pide(`${prefijo}/bonus/movie-journal-for-couples`)).status, 404, prefijo);
    }
});

// Its own checks are in scripts/print-red-pen-report.test.ts.
test('/print/red-pen-report (QR on page 189 of Vocabulary Builder and Grammar Workbook for Teens) answers 200, has no /bonus page', async () => {
    for (const prefijo of ['', '/es']) {
        const r = await pide(`${prefijo}/print/red-pen-report`);
        assert.equal(r.status, 200, prefijo);
        assert.match(r.headers.get('x-robots-tag') ?? '', /noindex, nofollow, noarchive/);
        assert.equal((await pide(`${prefijo}/bonus/red-pen-report`)).status, 404, prefijo);
    }
});

// Its own checks are in scripts/print-american-mah-jongg.test.ts.
test('/print/american-mah-jongg (QR at the end of American Mah Jongg for Beginners) answers 200, has no /bonus page', async () => {
    for (const prefijo of ['', '/es']) {
        const r = await pide(`${prefijo}/print/american-mah-jongg`);
        assert.equal(r.status, 200, prefijo);
        assert.match(r.headers.get('x-robots-tag') ?? '', /noindex, nofollow, noarchive/);
        assert.equal((await pide(`${prefijo}/bonus/american-mah-jongg`)).status, 404, prefijo);
    }
});

test('names that do not exist get the same 404 page under /print as under /bonus', async () => {
    const existe = (n: string) => getBookBySlugOrAlias(n) !== undefined;
    for (const [nombre, prefijo] of ['no-such-book', 'cozy', 'cozy-escapes-2'].flatMap((n) => [[n, ''], [n, '/es']])) {
        assert.ok(!existe(nombre));
        const [p, b] = await Promise.all([pide(`${prefijo}/print/${nombre}`), pide(`${prefijo}/bonus/${nombre}`)]);
        assert.equal(p.status, 404, nombre);
        assert.equal(b.status, 404, nombre);
        assert.match(p.headers.get('x-robots-tag') ?? '', /noindex/);
        assert.equal(contenido(await p.text()), contenido(await b.text()), nombre);
    }
    // books that are not in the list (even if they have a /bonus page), and other names of the ones that are
    for (const nombre of ['tattoo-flash', 'ink-bliss-imagination', 'zen-mandalas', 'cross-out-the-killer', 'negative-space-animals', 'black-white-art-therapy', 'power-black-white', 'cottagecore']) {
        assert.equal((await pide(`/print/${nombre}`)).status, 404, nombre);
        assert.equal((await pide(`/bonus/${nombre}`)).status, 200, nombre);
    }
    assert.equal((await pide('/print')).status, (await pide('/bonus')).status);
});

test('every old name of every book keeps working under /bonus, in both languages, with its own PDF', async () => {
    for (const [alias, id] of Object.entries(BOOK_ALIASES)) {
        for (const ruta of [`/bonus/${alias}`, `/es/bonus/${alias}`]) {
            const r = await pide(ruta);
            assert.equal(r.status, 200, ruta);
            assert.ok((await r.text()).includes(`href="${getBookBySlug(id)!.bonusPdf}"`), ruta);
        }
    }
});

test('/print and /bonus are treated the same: not in the sitemap, no rule in robots.txt, no public page links to them', async () => {
    const mapa = await pide('/sitemap.xml').then((r) => r.text());
    assert.ok(mapa.includes('/books/cozy-escapes'));
    assert.doesNotMatch(mapa, /\/(print|bonus|downloads)(\/|<|")/);
    const robots = await pide('/robots.txt').then((r) => r.text());
    assert.doesNotMatch(robots, /print|bonus/i);
    const publicas = [...mapa.matchAll(/<loc>https:\/\/funbookpublisher\.com([^<]*)<\/loc>/g)].map((m) => m[1] || '/');
    assert.ok(publicas.length > 80, `${publicas.length} public pages`);
    for (const ruta of publicas) {
        const r = await pide(ruta);
        assert.equal(r.status, 200, ruta);
        assert.doesNotMatch(await r.text(), /["'(/]\/?(es\/)?(print|bonus)\/[a-z]|\/downloads\//, ruta);
    }
});

// Ocean has its own words and four tips since 2 Dec 2026 (src/catalogo/paginas-propias.ts, scripts/tercera-tanda.test.ts).
test('the other pages of the same template keep their three tips', async () => {
    for (const ruta of ['/bonus/tattoo-flash', '/es/bonus/ink-bliss-imagination', '/bonus/zen-mandalas']) {
        const juntas = palabras(await pide(ruta).then((r) => r.text())).join(' | ');
        assert.ok(juntas.includes('Print at 100% scale. Letter and A4 paper both work. | Print on one side of the paper so ink never shows through. | Thicker paper (cardstock) works best with markers.'), ruta);
        assert.doesNotMatch(juntas, /odd pages/, ruta);
    }
});

test('the refund page, in both addresses: the exact sentence, its date, and no promise', async () => {
    for (const ruta of ['/refunds', '/es/refunds']) {
        const todas = palabras(await pide(ruta).then((r) => r.text()));
        assert.ok(todas.includes('Digital files downloaded from this website are non-refundable.'), ruta);
        assert.ok(todas.includes('Last updated: December 2026'), ruta);
        assert.deepEqual(todas.filter((p) => /not sold/i.test(p)), [], ruta);
        assert.deepEqual(todas.filter((p) => PROMESAS.test(p)), [], ruta);
    }
});

test('the PDFs of the eight books and the sample answer 200 and are not indexed', async () => {
    const m = cruceDe('cozy-escapes')!.muestra;
    for (const f of [...NOMBRES.map((n) => getBookBySlug(IMPRIMIR[n].id)!.bonusPdf!), m.tipo === 'libro' ? m.pdf : '']) {
        const r = await fetch(WEB + f, { method: 'HEAD' });
        assert.equal(r.status, 200, f);
        assert.equal(r.headers.get('content-type'), 'application/pdf', f);
        assert.match(r.headers.get('x-robots-tag') ?? '', /noindex/, f);
    }
});

test('the sample is saved with a plain name, by the link and by the file itself', async () => {
    const m = cruceDe('cozy-escapes')!.muestra;
    assert.ok(m.tipo === 'libro');
    for (const ruta of ['/print/cozy-escapes', '/es/bonus/cozy-escapes']) {
        const enlace = new RegExp(`<a\\b[^>]*href="${m.pdf}"[^>]*>`).exec(await pide(ruta).then((r) => r.text()))![0];
        assert.ok(enlace.includes('download="cozy-escapes-mysteries-sample.pdf"'), enlace);
    }
    const r = await fetch(WEB + m.pdf, { method: 'HEAD' });
    assert.equal(r.headers.get('content-disposition'), 'inline; filename="cozy-escapes-mysteries-sample.pdf"');
});

test('the two old PDF addresses always lead to the new PDF: noindex, and the plain file name', async () => {
    const movidos = { 'witchy-celestial': '/downloads/witchy-celestial-bonus-3bdc53dcbed2ba1e.pdf', 'spooky-kawaii': '/downloads/spooky-kawaii-bonus-e13a7779d47a8ea4.pdf' };
    for (const [nombre, antes] of Object.entries(movidos)) {
        const { id, archivo } = IMPRIMIR[nombre];
        const pdf = getBookBySlug(id)!.bonusPdf!;
        assert.doesNotMatch(pdf, /bonus/);
        for (const headers of LECTORES) {
            const salto = await pide(antes, headers);
            assert.equal(salto.status, 308, antes);
            assert.equal(new URL(salto.headers.get('location')!, WEB).pathname, pdf);
        }
        for (const ruta of [antes, `${antes}?x=1`, pdf]) {
            const r = await fetch(WEB + ruta, { method: 'HEAD' }); // follows the redirect, like a browser
            assert.equal(r.status, 200, ruta);
            assert.equal(new URL(r.url).pathname, pdf, ruta);
            assert.equal(r.headers.get('content-type'), 'application/pdf', ruta);
            assert.match(r.headers.get('x-robots-tag') ?? '', /noindex, nofollow, noarchive/, ruta);
            assert.equal(r.headers.get('content-disposition'), `inline; filename="${archivo}"`, ruta);
        }
        // a download that was cut can go on, also from the old address
        const parte = await fetch(WEB + antes, { headers: { range: 'bytes=0-99' } });
        assert.equal(parte.status, 206, antes);
        assert.match(Buffer.from(await parte.arrayBuffer()).toString('latin1'), /^%PDF-/);
    }
});

test('Cozy Escapes shows its own page, and no other book does', async () => {
    for (const nombre of NOMBRES) {
        const html = await pide(`/print/${nombre}`).then((r) => r.text());
        assert.equal(html.includes(CONTENIDO['cozy-escapes'].lamina.base), nombre === 'cozy-escapes', nombre);
        assert.equal(html.includes('id="r-seguir"'), Boolean(cruceDe(imprimirDe(IMPRIMIR[nombre].id)!.id)), nombre);
    }
});
