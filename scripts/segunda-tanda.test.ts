// Checks on a running site for the second release of 2 Dec 2026: the corrected Ocean PDF behind the printed address
// (the QR inside the book never changes), the old Ocean PDF address leading to the new one, the privacy sentence of
// The Empty Nail, the paperback wording, the clean Cozy Escapes cover and the plain names the eight PDFs are saved with.
// Run:  npx tsx --test scripts/segunda-tanda.test.ts            (a local server on http://localhost:3471)
//       FBP_WEB=https://funbookpublisher.com npx tsx --test scripts/segunda-tanda.test.ts
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { IMPRIMIR } from '../src/catalogo/imprimir';
import { getBookBySlug } from '../src/data/helpers';

const WEB = process.env.FBP_WEB ?? 'http://localhost:3471';
const OCEAN_NUEVO = '/downloads/ocean-fantasy-9b9e12c7f65bcf62.pdf';
const OCEAN_ANTES = '/downloads/ocean-fantasy-bonus-9b9e12c7f65bcf62.pdf';
const OCEAN_MD5 = '8c210cce8fccafff79aaaa2f4606c5ca'; // the only file approved by auditor-final-kdp
const md5 = (b: ArrayBuffer | Buffer) => createHash('md5').update(Buffer.from(b as ArrayBuffer)).digest('hex');
const texto = (html: string) => html.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, '').replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ');

test('Ocean: the printed address answers 200 in both languages and links the new PDF, never the old one', async () => {
    assert.equal(getBookBySlug('ocean')!.bonusPdf, OCEAN_NUEVO);
    for (const ruta of ['/bonus/ocean', '/es/bonus/ocean']) {
        const r = await fetch(WEB + ruta, { redirect: 'manual' });
        assert.equal(r.status, 200, ruta);
        assert.match(r.headers.get('x-robots-tag') ?? '', /noindex/, ruta);
        const html = await r.text();
        assert.ok(html.includes(`href="${OCEAN_NUEVO}"`), ruta);
        assert.ok(!html.includes(OCEAN_ANTES), ruta);
    }
});

test('Ocean: the new PDF is the approved file, not indexed', async () => {
    const r = await fetch(WEB + OCEAN_NUEVO);
    assert.equal(r.status, 200);
    assert.equal(r.headers.get('content-type'), 'application/pdf');
    assert.match(r.headers.get('x-robots-tag') ?? '', /noindex, nofollow, noarchive/);
    assert.equal(md5(await r.arrayBuffer()), OCEAN_MD5);
});

test('Ocean: the old PDF address leads to the new file, also for a cut download', async () => {
    const salto = await fetch(WEB + OCEAN_ANTES, { redirect: 'manual' });
    assert.equal(salto.status, 308);
    assert.equal(new URL(salto.headers.get('location')!, WEB).pathname, OCEAN_NUEVO);
    for (const ruta of [OCEAN_ANTES, `${OCEAN_ANTES}?x=1`]) {
        const r = await fetch(WEB + ruta);
        assert.equal(r.status, 200, ruta);
        assert.equal(new URL(r.url).pathname, OCEAN_NUEVO, ruta);
        assert.equal(r.headers.get('content-disposition'), 'inline; filename="ocean-fantasy-activity-pack.pdf"', ruta);
        assert.equal(md5(await r.arrayBuffer()), OCEAN_MD5, ruta);
    }
    const parte = await fetch(WEB + OCEAN_ANTES, { headers: { range: 'bytes=0-99' } });
    assert.equal(parte.status, 206);
    assert.match(Buffer.from(await parte.arrayBuffer()).toString('latin1'), /^%PDF-/);
});

test('privacy names what The Empty Nail page counts, in both languages', async () => {
    const frases: [string, string][] = [
        ['/privacy', 'The Empty Nail. On its page, when a button or link that goes to Amazon is pressed: which button or link it is, which book the page belongs to and which Amazon store it opens.'],
        ['/es/privacy', 'The Empty Nail. En su página, cuando se pulsa un botón o enlace que lleva a Amazon: qué botón o enlace es, de qué libro es la página y qué tienda de Amazon abre.'],
    ];
    for (const [ruta, frase] of frases) {
        const r = await fetch(WEB + ruta);
        assert.equal(r.status, 200, ruta);
        assert.ok(texto(await r.text()).includes(frase), ruta);
    }
});

test('home and FAQ say every book is a paperback, in both languages', async () => {
    const casos: [string, string][] = [
        ['/', 'Paperbacks made to be used with a pen or pencil.'],
        ['/es', 'Libros de tapa blanda pensados para usar con bolígrafo o lápiz.'],
        ['/faq', 'Our books come in paperback, made to be used with a pen or pencil.'],
        ['/es/faq', 'Nuestros libros están en tapa blanda, pensados para usar con bolígrafo o lápiz.'],
    ];
    for (const [ruta, frase] of casos) {
        const t = texto(await fetch(WEB + ruta).then((r) => r.text()));
        assert.ok(t.includes(frase), ruta);
        assert.doesNotMatch(t, /Almost all are paperbacks|Casi todos son de tapa blanda/, ruta);
    }
});

test('the Cozy Escapes cover served is the clean one in the repository', async () => {
    const r = await fetch(WEB + '/covers/cozy-escapes.png');
    assert.equal(r.status, 200);
    assert.equal(md5(await r.arrayBuffer()), md5(readFileSync('public/covers/cozy-escapes.png')));
});

test('the eight PDFs are saved with their plain name, from the page and from a link that skips it', async () => {
    for (const { id, archivo } of Object.values(IMPRIMIR)) {
        const pdf = getBookBySlug(id)!.bonusPdf!;
        const r = await fetch(WEB + pdf, { method: 'HEAD' });
        assert.equal(r.status, 200, pdf);
        assert.equal(r.headers.get('content-disposition'), `inline; filename="${archivo}"`, pdf);
    }
});
