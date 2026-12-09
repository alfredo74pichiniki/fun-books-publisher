// Checks for /print/american-mah-jongg, the address printed as a QR at the end of "American Mahjong for Beginners".
// CRITICAL: the address is printed on paper, so it can never stop working. The book is not on sale yet (no ASIN).
// The first test reads only the code; the others need a running site.
// Run:  npx tsx --test scripts/print-american-mah-jongg.test.ts            (a local server on http://localhost:3471)
//       FBP_WEB=https://funbookpublisher.com npx tsx --test scripts/print-american-mah-jongg.test.ts
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { MAH_JONGG as M } from '../src/app/[locale]/print/[slug]/american-mah-jongg';
import { PROMESAS } from '../src/catalogo/promesas';

const WEB = process.env.FBP_WEB ?? 'http://localhost:3471';
const RUTA = '/print/american-mah-jongg';
const PDF_MD5 = '1537f8d87471a4bd8d5d98be459eb99f'; // the approved file: 8 letter-size pages
// House rules for this page (Alfredo, Dec 2026): no promise, no review request, no stars, no long dashes, and never the
// name of the league that publishes the yearly card.
const PROHIBIDAS = /(?<![\w-])(exclusive|unlock(ed|s)?|reviews?|stars?|rating|thank(s| you)?|extra|NMJL|league|official)(?![\w-])|[–—]/i;
const LECTORES: Record<string, string>[] = [
    {}, { 'accept-language': 'es-ES,es;q=0.9' }, { cookie: 'NEXT_LOCALE=es' }, { cookie: 'NEXT_LOCALE=en' },
];
const md5 = (b: ArrayBuffer | Buffer) => createHash('md5').update(Buffer.from(b as ArrayBuffer)).digest('hex');
const pide = (ruta: string, headers: Record<string, string> = {}) => fetch(WEB + ruta, { headers, redirect: 'manual' });
const entidades = (x: string) => x.replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"');
/** What people, screen readers and link previews get: text, and alt, aria, title, download and meta values. */
function palabras(html: string): string[] {
    const limpio = html.replace(/<!--.*?-->/g, '').replace(/<(script|style)\b[\s\S]*?<\/\1>/g, '');
    const texto = limpio.replace(/<\/?(span|strong|em|a)\b[^>]*>/g, '').split(/<[^>]*>/);
    const atributos = [...limpio.matchAll(/\s(alt|title|aria-label|download|content)="([^"]*)"/g)]
        .map((m) => m[2]).filter((v) => !/^(https?:)?\/\//.test(v) && !v.startsWith('/'));
    return [...texto, ...atributos].map((t) => entidades(t).replace(/\s+/g, ' ').trim()).filter(Boolean);
}

test('the words of the page: no promise, no review, no stars, and the file in /public is the approved one', () => {
    const todas = [M.libro, M.para, M.encabezado, M.texto, M.frente.alt, M.detras.alt, M.pie, M.archivo, M.metaTitulo,
        M.metaDescripcion, ...M.consejos, ...M.partes.flatMap((h) => [h.paginas, h.titulo, h.texto, h.alt]), ...M.pasos.flatMap((p) => [p.titulo, p.texto])];
    for (const x of todas) {
        assert.doesNotMatch(x, PROMESAS, x);
        assert.doesNotMatch(x, PROHIBIDAS, x);
    }
    assert.equal(M.partes.length, 4);
    assert.deepEqual(M.partes.map((h) => h.titulo), ['East', 'South', 'West', 'North']);
    assert.match(M.texto, /No sign-up and no email/);
    assert.equal(md5(readFileSync(`public${M.pdf}`)), PDF_MD5);
    // and the check would notice one bad word
    for (const mala of ['Your free pages', 'a bonus sheet', 'extra sheets', 'a gift for you', 'leave a review', '5 stars', 'Thank you', 'the NMJL card', 'National Mah Jongg League', `step 1 ${String.fromCharCode(0x2013)} 2`]) {
        assert.ok(PROMESAS.test(mala) || PROHIBIDAS.test(mala), mala);
    }
});

test('the printed address answers 200 to every reader, in both languages, without a redirect, and is not indexed', async () => {
    for (const ruta of [RUTA, `/es${RUTA}`]) {
        for (const headers of LECTORES) {
            const r = await pide(ruta, headers);
            const quien = `${ruta} ${JSON.stringify(headers)}`;
            assert.equal(r.status, 200, quien);
            assert.match(r.headers.get('x-robots-tag') ?? '', /noindex, nofollow, noarchive/, quien);
            const html = await r.text();
            assert.match(html, /<meta name="robots" content="noindex, nofollow"\/>/, quien);
            assert.match(html, /<main[^>]*>/, quien);
            assert.ok(html.includes(`<title>${M.metaTitulo} | Fun Books Publisher</title>`), quien);
        }
    }
});

test('the page: the download, the follow button, and no word that promises, asks for a review or names a book link', async () => {
    const html = await pide(RUTA).then((r) => r.text());
    const enlace = new RegExp(`<a\\b[^>]*href="${M.pdf}"[^>]*>`).exec(html)?.[0] ?? '';
    assert.ok(enlace.includes(`download="${M.archivo}"`), enlace);
    assert.ok(html.includes('href="https://www.amazon.com/stores/author/B0DWTVSDXB"'), 'follow the author');
    assert.doesNotMatch(html, /amazon\.[a-z.]+\/(dp|gp\/product)\//, 'the book is not on sale yet: no link to a product page');
    const todas = palabras(html);
    const juntas = todas.join(' | ');
    for (const x of [M.encabezado, M.texto, 'Download the PDF', ...M.consejos, ...M.partes.map((h) => h.texto), ...M.pasos.map((p) => p.texto), 'Follow us on Amazon.']) {
        assert.ok(juntas.includes(entidades(x)), `does not say: ${x}`);
    }
    assert.deepEqual(todas.filter((p) => PROMESAS.test(p)), []);
    assert.deepEqual(todas.filter((p) => PROHIBIDAS.test(p)), []);
    assert.doesNotMatch(html, /type="email"|<form\b/, 'no sign-up');
});

test('the PDF: 200, the approved md5, noindex and its plain name when saved', async () => {
    const r = await fetch(WEB + M.pdf);
    assert.equal(r.status, 200);
    assert.equal(r.headers.get('content-type'), 'application/pdf');
    assert.match(r.headers.get('x-robots-tag') ?? '', /noindex, nofollow, noarchive/);
    assert.equal(r.headers.get('content-disposition'), `inline; filename="${M.archivo}"`);
    assert.equal(md5(await r.arrayBuffer()), PDF_MD5);
});

test('only the printed name exists: /bonus/ of it and names close to it are 404, and nothing public links to it', async () => {
    for (const ruta of ['/bonus/american-mah-jongg', '/es/bonus/american-mah-jongg', '/print/american-mah-jong',
        '/print/mah-jongg', '/print/american-mah-jongg-2']) {
        const r = await pide(ruta);
        assert.equal(r.status, 404, ruta);
        assert.match(r.headers.get('x-robots-tag') ?? '', /noindex/, ruta);
    }
    const mapa = await pide('/sitemap.xml').then((r) => r.text());
    assert.doesNotMatch(mapa, /american-mah-jongg/);
    for (const ruta of ['/', '/books', '/about']) {
        assert.doesNotMatch(await pide(ruta).then((r) => r.text()), /american-mah-jongg/, ruta);
    }
});

test('the spelling of the title (/print/american-mahjong) leads to the printed address, in both languages', async () => {
    for (const [desde, hacia] of [['/print/american-mahjong', RUTA], ['/es/print/american-mahjong', '/es' + RUTA]]) {
        const r = await pide(desde);
        assert.equal(r.status, 308, desde);
        assert.equal(new URL(r.headers.get('location') ?? '', WEB).pathname, hacia, desde);
        const fin = await fetch(WEB + desde);
        assert.equal(fin.status, 200, desde);
    }
});
