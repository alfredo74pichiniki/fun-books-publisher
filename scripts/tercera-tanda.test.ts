// Checks on a running site for the third release of 2 Dec 2026: the Ocean page says what its pages are and never
// promises a gift (like the eight Monochrome pages), and the PDF of The Empty Nail is saved with its plain name.
// Run:  npx tsx --test scripts/tercera-tanda.test.ts            (a local server on http://localhost:3471)
//       FBP_WEB=https://funbookpublisher.com npx tsx --test scripts/tercera-tanda.test.ts
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { paginaPropia } from '../src/catalogo/paginas-propias';
import { PROMESAS } from '../src/catalogo/promesas';
import { getBookBySlug } from '../src/data/helpers';

const WEB = process.env.FBP_WEB ?? 'http://localhost:3471';
const OCEAN_PDF = '/downloads/ocean-fantasy-9b9e12c7f65bcf62.pdf';
const OCEAN_MD5 = '8c210cce8fccafff79aaaa2f4606c5ca'; // the only file approved by auditor-final-kdp
const NAIL_PDF = '/downloads/the-empty-nail-58c2416f94f3ecd9.pdf';
const NAIL_MD5 = 'be907f5dea9bd53d220b89361abd253c';
const md5 = (b: ArrayBuffer) => createHash('md5').update(Buffer.from(b)).digest('hex');
const entidades = (x: string) => x.replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"');
const texto = (html: string) => entidades(html.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, '').replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ');
// Every attribute value a reader or a link preview can see or hear: alt, title, aria-label, download and the
// content of the meta tags, except addresses (an address may hold /bonus/, which is not a word on the page).
const atributos = (html: string) => [...html.replace(/<script\b[\s\S]*?<\/script>/g, '').matchAll(/\s(alt|title|aria-label|download|content)="([^"]*)"/g)]
    .map((m) => entidades(m[2])).filter((v) => !/^(https?:)?\/\//.test(v) && !v.startsWith('/'));

const titulo = getBookBySlug('ocean')!.title.replace(/\s+[–—]\s+/g, ': ');
const ocean = paginaPropia('ocean', titulo)!;

test('Ocean: its own words have no promise and name the 19 pages of the approved PDF', () => {
    for (const x of [ocean.para, ocean.encabezado, ocean.texto, ...ocean.consejos, ocean.metaTitulo, ocean.metaDescripcion, ocean.archivo]) {
        assert.doesNotMatch(x, PROMESAS, x);
        assert.doesNotMatch(x, /[–—]/, x);
    }
    assert.match(ocean.texto, /No sign-up and no email/);
    assert.equal(ocean.archivo, 'ocean-fantasy-activity-pack.pdf');
});

test('Ocean: both addresses show those words, with no promise in the text, the metadata or the attributes', async () => {
    for (const ruta of ['/bonus/ocean', '/es/bonus/ocean']) {
        const r = await fetch(WEB + ruta, { redirect: 'manual' });
        assert.equal(r.status, 200, ruta);
        assert.match(r.headers.get('x-robots-tag') ?? '', /noindex/, ruta);
        const html = await r.text();
        const t = texto(html);
        for (const x of [`${ocean.para} ${titulo}`, ocean.encabezado, ocean.texto, ...ocean.consejos]) assert.ok(t.includes(x), `${ruta}: ${x}`);
        assert.doesNotMatch(t, PROMESAS, ruta);
        assert.deepEqual(atributos(html).filter((v) => PROMESAS.test(v)), [], ruta);
        assert.ok(entidades(html).includes(`<title>${ocean.metaTitulo} | Fun Books Publisher</title>`), ruta);
        assert.ok(entidades(html).includes(`<meta name="description" content="${ocean.metaDescripcion}"/>`), ruta);
        assert.match(html, /<meta name="robots" content="noindex, nofollow"\/>/, ruta);
        assert.doesNotMatch(html, /type="email"|name="email"/i, ruta);
    }
});

test('Ocean: the button still downloads the approved PDF, saved as ocean-fantasy-activity-pack.pdf', async () => {
    assert.equal(getBookBySlug('ocean')!.bonusPdf, OCEAN_PDF);
    for (const ruta of ['/bonus/ocean', '/es/bonus/ocean']) {
        const html = await fetch(WEB + ruta).then((r) => r.text());
        assert.ok(html.includes(`href="${OCEAN_PDF}" download="ocean-fantasy-activity-pack.pdf"`), ruta);
    }
    const r = await fetch(WEB + OCEAN_PDF);
    assert.equal(r.status, 200);
    assert.equal(r.headers.get('content-disposition'), 'inline; filename="ocean-fantasy-activity-pack.pdf"');
    assert.equal(md5(await r.arrayBuffer()), OCEAN_MD5);
});

test('the other books of the generic page keep their words (Ocean is the only one changed in this release)', async () => {
    const html = await fetch(WEB + '/bonus/tattoo-flash').then((r) => r.text());
    assert.ok(texto(html).includes('Your bonus pages are ready.'));
});

test('The Empty Nail: its PDF is saved as "The Empty Nail.pdf", the same name as its link', async () => {
    const r = await fetch(WEB + NAIL_PDF);
    assert.equal(r.status, 200);
    assert.equal(r.headers.get('content-disposition'), 'inline; filename="The Empty Nail.pdf"');
    assert.match(r.headers.get('x-robots-tag') ?? '', /noindex, nofollow, noarchive/);
    assert.equal(md5(await r.arrayBuffer()), NAIL_MD5);
    for (const ruta of ['/empty-nail', '/es/empty-nail']) {
        const html = await fetch(WEB + ruta).then((x) => x.text());
        assert.ok(html.includes(`href="${NAIL_PDF}" download="The Empty Nail.pdf"`), ruta);
    }
});
