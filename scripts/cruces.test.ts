// Tests of the gift page entries (src/catalogo/cruces.ts) and the Amazon stores (src/catalogo/tiendas.ts).
// Run: npx tsx --test scripts/cruces.test.ts
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { test } from 'node:test';
import type { NextConfig } from 'next';
import { BIRTHDAY_TRIVIA_SLUGS } from '../src/app/[locale]/bonus/[slug]/birthday-trivia-bonus';
import { COMPASS_SLUGS } from '../src/app/[locale]/bonus/[slug]/compass-gifts';
import { CROSS_OUT_SLUGS } from '../src/app/[locale]/bonus/[slug]/cross-out-bonuses';
import { CURSIVE_SLUGS } from '../src/app/[locale]/bonus/[slug]/cursive-bonus';
import { LOGIC_GRID_SLUGS } from '../src/app/[locale]/bonus/[slug]/logic-grid-bonus';
import { MEMORIA_SLUGS } from '../src/app/[locale]/bonus/[slug]/memoria-bonus';
import { NOSTALGIA_SLUGS } from '../src/app/[locale]/bonus/[slug]/nostalgia-bonus';
import { ONE_CLUE_SLUGS } from '../src/app/[locale]/bonus/[slug]/one-clue-bonus';
import { CONTENIDO } from '../src/app/[locale]/bonus/[slug]/regalo-contenido';
import { SECRET_SCIENCE_SLUGS } from '../src/app/[locale]/bonus/[slug]/secret-science-agency-bonus';
import { STATES_SLUGS } from '../src/app/[locale]/bonus/[slug]/states-bonus';
import { WHO_WAS_WHERE_SLUGS } from '../src/app/[locale]/bonus/[slug]/who-was-where-bonus';
import { CRUCES, cruceDe, libroDe, type Cruce } from '../src/catalogo/cruces';
import { fallosCruces, type Sitio } from '../src/catalogo/cruces-comprobar';
import { IMPRIMIR, imprimirDe, porNombre, textosImprimir } from '../src/catalogo/imprimir';
import { PROMESAS } from '../src/catalogo/promesas';
import { componer, validar } from '../src/catalogo/puro';
import { adivinar, TIENDAS, urlAmazon } from '../src/catalogo/tiendas';
import { getBookBySlugOrAlias, getBooksWithBonus } from '../src/data/helpers';
import { paginasPdf } from './leer-pdf';

// Every gift with a page of its own, under the name page.tsx uses for its list.
const PROPIAS: Record<string, string[]> = {
    BIRTHDAY_TRIVIA_SLUGS, COMPASS_SLUGS, CROSS_OUT_SLUGS, CURSIVE_SLUGS, LOGIC_GRID_SLUGS, MEMORIA_SLUGS,
    NOSTALGIA_SLUGS, ONE_CLUE_SLUGS, SECRET_SCIENCE_SLUGS, STATES_SLUGS, WHO_WAS_WHERE_SLUGS,
};

const publico = (ruta: string) => new URL(`../public${ruta}`, import.meta.url);
const catalogo = () => componer(validar(JSON.parse(readFileSync(new URL('../src/catalogo/catalogo-fbp.json', import.meta.url), 'utf8'))), 'copia');
const regalo = (id: string) => getBooksWithBonus().find((b) => b.id === id)!;
const sitio = (): Sitio => ({
    contenidos: CONTENIDO,
    regalos: new Set(getBooksWithBonus().map((b) => b.id)),
    propias: new Set(Object.values(PROPIAS).flat()),
    regaloDe: new Map(catalogo().libros.map((l) => [l.asin, l.regalo])),
});

test('only Cozy Escapes is filled in and active, and it belongs to its own book', () => {
    assert.deepEqual(Object.keys(CRUCES), ['cozy-escapes']);
    assert.deepEqual(Object.keys(CRUCES).filter((id) => cruceDe(id)), ['cozy-escapes']);
    assert.equal(cruceDe('cozy-escapes')!.asin, regalo('cozy-escapes').asin);
    for (const id of ['spooky-kawaii', 'negative-space-animals', 'toString', '__proto__']) assert.equal(cruceDe(id), undefined);
});

test('the entries, their words, the gift pages and the catalog agree', () => {
    assert.deepEqual(fallosCruces(CRUCES, sitio()), []);
});

test('the list of gifts with a page of their own is the same as in page.tsx', () => {
    const pagina = readFileSync(new URL('../src/app/[locale]/bonus/[slug]/page.tsx', import.meta.url), 'utf8');
    assert.deepEqual([...new Set(pagina.match(/\b[A-Z_]+_SLUGS\b/g))].sort(), Object.keys(PROPIAS).sort());
    // every own page is chosen before the entries are read, so an entry for one of them would never be used
    const landings = [...pagina.matchAll(/return <(\w+) /g)].map((m) => m[1]);
    assert.equal(landings.at(-1), 'PaginaLibro');
    assert.equal(landings.length, Object.keys(PROPIAS).length + 1);
});

test('each mistake is reported, not ignored', () => {
    const s = sitio();
    const cozy = CRUCES['cozy-escapes'];
    const con = (cambio: Partial<Cruce>, contenidos: Sitio['contenidos'] = CONTENIDO) =>
        fallosCruces({ 'cozy-escapes': { ...cozy, ...cambio } }, { ...s, contenidos }).join('\n');
    const { siguiente, muestra, ...resto } = CONTENIDO['cozy-escapes'];

    assert.match(con({}, {}), /active, but it has no words/);
    assert.equal(con({ activo: false }, {}), '', 'an entry that is not active can wait for its words');
    assert.match(con({}, { 'cozy-escapes': { ...resto, muestra } }), /siguiente is a book, but its words are missing/);
    assert.match(con({}, { 'cozy-escapes': { ...resto, siguiente } }), /muestra is a book, but its words are missing/);
    assert.match(con({ muestra: { tipo: 'ninguno', motivo: 'x' } }), /muestra is "ninguno", but it has words/);
    assert.match(con({ siguiente: { tipo: 'libro', asin: cozy.asin, motivo: 'x' } }), /points to its own book/);
    assert.match(con({ siguiente: { tipo: 'libro', asin: 'B0NOTSALE1', motivo: 'x' } }), /B0NOTSALE1 is not in the catalog/);
    assert.match(con({ siguiente: { tipo: 'libro', asin: 'B0HK7WHK1G', motivo: 'x' } }), /are the same book/);
    assert.match(con({ siguiente: { tipo: 'ninguno', motivo: ' ' } }), /siguiente has no reason/);
    assert.match(con({ asin: 'B0GWY67XKF' }), /B0GWY67XKF is not the book of this gift/);
    assert.match(fallosCruces({}, s).join(), /it has words, but no entry/);
    // every gift with a page of its own, and an old address that is not the id of its book
    for (const id of s.propias) {
        assert.match(fallosCruces({ [id]: cozy }, s).join('\n'), new RegExp(`^${id}: this gift has a page of its own`, 'm'));
    }
    assert.match(fallosCruces({ cottagecore: cozy }, s).join('\n'), /cottagecore: not the id of a book with a generic gift page/);
});

test('the next book and the sample book are found by exact ASIN, and hidden (never replaced) when missing', () => {
    const c = catalogo();
    const cozy = cruceDe('cozy-escapes')!;
    assert.equal(libroDe(c, cozy.siguiente)!.asin, 'B0GWY67XKF');
    assert.equal(libroDe(c, cozy.muestra)!.asin, 'B0HK7WHK1G');
    const sin = { libros: c.libros.filter((l) => l.asin !== 'B0GWY67XKF' && l.asin !== 'B0HK7WHK1G') };
    assert.equal(libroDe(sin, cozy.siguiente), undefined);
    assert.equal(libroDe(sin, cozy.muestra), undefined);
    assert.equal(libroDe(c, { tipo: 'ninguno', motivo: 'no book fits this reader' }), undefined);
});

test('every file of an active page exists, and the sizes shown are the real ones', () => {
    for (const [id, k] of Object.entries(CONTENIDO)) {
        const c = cruceDe(id)!;
        assert.equal(Math.round(statSync(publico(regalo(id).bonusPdf!)).size / 1e6), k.pesoMB);
        const parejas = [k.siguiente?.pareja, k.muestra?.pareja];
        for (const p of parejas) if (p) for (const f of [p.antes, p.despues]) assert.ok(existsSync(publico(f)), f);
        for (const h of k.muestra?.hojas ?? []) assert.ok(existsSync(publico(h.src)), h.src);
        for (const f of [...k.lamina.anchos.map((a) => `${a}.avif`), '1080.webp']) assert.ok(existsSync(publico(`${k.lamina.base}-${f}`)), f);
        if (c.muestra.tipo === 'libro') {
            assert.match(c.muestra.pdf, /^\/downloads\/[a-z0-9-]+-[0-9a-f]{16}\.pdf$/);
            assert.equal(Math.round(statSync(publico(c.muestra.pdf)).size / 1e5) / 10, k.muestra!.pesoMB);
            assert.equal(paginasPdf(publico(c.muestra.pdf)).length, k.muestra!.paginas);
            // the name of the saved file is the one in the address without its random ending
            assert.equal(k.muestra!.archivo, c.muestra.pdf.replace(/^.*\/|-[0-9a-f]{16}(?=\.pdf$)/g, ''));
        }
    }
});

test('the words of an active page: no long dashes, no reward, no pressure, no health claims', () => {
    const texto = JSON.stringify(CONTENIDO);
    assert.doesNotMatch(texto, /[–—]/);
    assert.doesNotMatch(texto, /thank|reward|review|hurry|limited|today only|stress|anxiety|therapy/i);
});

test('the words of an active page never promise anything', () => {
    for (const mala of ['Your Free Gift', 'a free download', 'BONUS pages', 'extra pages to print', 'tu regalo', 'es gratis', 'un premio']) assert.match(mala, PROMESAS);
    for (const buena of ['/bonus/cozy-escapes', 'bonus_download', 'a freelance pen', 'Print at Home']) assert.doesNotMatch(buena.replace(/^\/bonus\/|_download/g, 'x'), PROMESAS);
    const textos: string[] = [];
    const recorre = (v: unknown) => {
        if (typeof v === 'string') textos.push(v);
        else if (v && typeof v === 'object') Object.values(v).forEach(recorre);
    };
    recorre(CONTENIDO);
    assert.ok(textos.length > 40);
    for (const t of textos) assert.doesNotMatch(t, PROMESAS);
});

test('the eight printed names: each one is the book its /bonus address shows today, and its words promise nothing', () => {
    assert.deepEqual(Object.entries(IMPRIMIR).map(([nombre, x]) => `${nombre} = ${x.id}`), [
        'cozy-escapes = cozy-escapes', 'monochrome-vol-3 = negative-space-animals', 'botanicals = botanicals',
        'cottagecore-homestead = cottagecore-homestead', 'witchy-celestial = witchy-celestial', 'spooky-kawaii = spooky-kawaii',
        'monochrome-vol-4 = black-white-art-therapy', 'monochrome-mandala = monochrome-mandala',
    ]);
    for (const [nombre, x] of Object.entries(IMPRIMIR)) {
        const libro = getBookBySlugOrAlias(nombre)!;
        assert.equal(libro.id, x.id, nombre);
        assert.ok(existsSync(publico(libro.bonusPdf!)), libro.bonusPdf);
        assert.match(x.archivo, /^[a-z-]+\.pdf$/);
        for (const t of [...Object.values(textosImprimir(x, libro.title)), x.archivo.replace(/[-.]/g, ' '), nombre.replace(/-/g, ' ')]) {
            assert.doesNotMatch(t, PROMESAS);
            assert.doesNotMatch(t, /[–—]/.test(libro.title) ? /thank|review/i : /[–—]|thank|review/i);
        }
        assert.equal(porNombre(nombre), x);
        assert.equal(imprimirDe(x.id), x);
    }
    for (const no of ['tattoo-flash', 'negative-space-animals', 'cross-out-the-killer', 'toString', '__proto__', '']) assert.equal(porNombre(no), undefined);
    assert.equal(imprimirDe('tattoo-flash'), undefined);
    // the words of Cozy's own page say the same as the rest
    const cozy = textosImprimir(IMPRIMIR['cozy-escapes'], '');
    assert.equal(CONTENIDO['cozy-escapes'].titulo, cozy.encabezado);
    assert.equal(CONTENIDO['cozy-escapes'].texto, cozy.texto);
});

test('the PDFs of the eight books have the pages they had when they were checked', () => {
    const paginas = Object.fromEntries(Object.keys(IMPRIMIR).map((n) => [n, paginasPdf(publico(getBookBySlugOrAlias(n)!.bonusPdf!)).length]));
    assert.deepEqual(paginas, {
        'cozy-escapes': 108, 'monochrome-vol-3': 111, botanicals: 108, 'cottagecore-homestead': 108,
        'witchy-celestial': 108, 'spooky-kawaii': 108, 'monochrome-vol-4': 108, 'monochrome-mandala': 109,
    });
});

for (const [nombre, x] of Object.entries(IMPRIMIR)) {
    test(`the printing advice of ${nombre} is true: ${x.dibujos} drawings on the odd pages ${x.primera} to ${x.ultima}, and blank pages between them`, () => {
        const paginas = paginasPdf(publico(getBookBySlugOrAlias(nombre)!.bonusPdf!));
        // a drawing is one big image; a blank page has no image, or the picture of an empty page (under 10 KB)
        // this reads the structure of the file: it cannot tell a drawing from another full page picture
        const esDibujo = (n: number) => {
            const { imagenes } = paginas[n - 1];
            return imagenes.length === 1 && imagenes[0].w >= 1300 && imagenes[0].h >= 1300 && imagenes[0].bytes > 150_000;
        };
        const peso = (n: number) => paginas[n - 1].imagenes.reduce((t, i) => t + i.bytes, 0);
        assert.equal(x.primera % 2, 1);
        assert.equal((x.ultima - x.primera) / 2 + 1, x.dibujos);
        for (let n = x.primera; n <= x.ultima; n += 2) assert.ok(esDibujo(n), `page ${n} is not a drawing`);
        for (let n = x.primera + 1; n <= x.ultima + 1; n += 2) assert.ok(peso(n) < 20_000, `page ${n} is not blank`);
        assert.equal(textosImprimir(x, '').paginas, `To print all ${x.dibujos} drawings, choose odd pages only, ${x.primera} to ${x.ultima}.`);
    });
}

test('Cozy Escapes gives the same advice in its own page', () => {
    assert.deepEqual(CONTENIDO['cozy-escapes'].consejos.filter((c) => c.includes('odd pages')), [textosImprimir(IMPRIMIR['cozy-escapes'], '').paginas]);
});

test('the PDFs that moved: the old address leads to the file of the book, with its download name', async () => {
    const config = (await import('../next.config')).default as NextConfig;
    const redirecciones = (await config.redirects!()) as { source: string; destination: string; permanent: boolean }[];
    const cabeceras = await config.headers!();
    const movidos = { 'witchy-celestial': '/downloads/witchy-celestial-bonus-3bdc53dcbed2ba1e.pdf', 'spooky-kawaii': '/downloads/spooky-kawaii-bonus-e13a7779d47a8ea4.pdf' };
    assert.equal(redirecciones.length, 5);
    // Ejercicios de Memoria (2 dec 2026): the PDFs lost "regalo" in their names; the old names lead to the new files
    for (const [antes, ahora] of [
        ['/downloads/ejercicios-memoria-2-regalo-37d8eba0a6cf8e3c.pdf', '/downloads/ejercicios-memoria-2-28ef611b13dc1719.pdf'],
        ['/downloads/ejercicios-memoria-regalo-250f5af46e557380.pdf', '/downloads/ejercicios-memoria-250f5af46e557380.pdf'],
    ]) {
        assert.deepEqual(redirecciones.find((r) => r.source === antes), { source: antes, destination: ahora, permanent: true });
        assert.ok(!existsSync(publico(antes)), `${antes} is no longer a file`);
        assert.ok(existsSync(publico(ahora)), `${ahora} exists`);
    }
    assert.deepEqual(redirecciones.find((r) => r.source === '/downloads/ocean-fantasy-bonus-9b9e12c7f65bcf62.pdf'),
        { source: '/downloads/ocean-fantasy-bonus-9b9e12c7f65bcf62.pdf', destination: getBookBySlugOrAlias('ocean')!.bonusPdf!, permanent: true });
    for (const [nombre, antes] of Object.entries(movidos)) {
        const x = IMPRIMIR[nombre];
        const pdf = getBookBySlugOrAlias(nombre)!.bonusPdf!;
        assert.deepEqual(redirecciones.find((r) => r.source === antes), { source: antes, destination: pdf, permanent: true });
        assert.ok(!existsSync(publico(antes)), `${antes} is no longer a file`);
        assert.doesNotMatch(pdf, /bonus/);
        const disposicion = cabeceras.filter((c) => c.source === pdf).flatMap((c) => c.headers);
        assert.deepEqual(disposicion, [{ key: 'Content-Disposition', value: `inline; filename="${x.archivo}"` }]);
    }
    // every one of the eight is saved with its plain name, once
    for (const x of Object.values(IMPRIMIR)) {
        const pdf = getBookBySlugOrAlias(x.id)!.bonusPdf!;
        const disposicion = cabeceras.filter((c) => c.source === pdf).flatMap((c) => c.headers);
        assert.deepEqual(disposicion, [{ key: 'Content-Disposition', value: `inline; filename="${x.archivo}"` }], pdf);
    }
});

test('the refund page keeps its condition and promises nothing', () => {
    const pagina = readFileSync(new URL('../src/app/[locale]/(site)/refunds/page.tsx', import.meta.url), 'utf8');
    assert.ok(pagina.includes('<p>Digital files downloaded from this website are non-refundable.</p>'));
    assert.ok(pagina.includes('<strong>Last updated:</strong> December 2026'));
    assert.doesNotMatch(pagina, /not sold|additional cost/i);
    assert.doesNotMatch(pagina.replace(/<[^>]+>/g, ' '), PROMESAS);
});

test('the component has no words that belong to one book', () => {
    const codigo = readFileSync(new URL('../src/app/[locale]/bonus/[slug]/RegaloConCruces.tsx', import.meta.url), 'utf8');
    assert.doesNotMatch(codigo, /puzzles|six marks|cardstock|odd pages|fineliner|Cozy|Cottagecore|B0[A-Z0-9]{8}/);
});

test('the Amazon addresses of the four stores', () => {
    assert.deepEqual(TIENDAS.map((t) => t.id), ['US', 'UK', 'CA', 'AU']);
    assert.equal(urlAmazon('US', { tipo: 'libro', asin: 'B0GWY67XKF' }), 'https://www.amazon.com/dp/B0GWY67XKF');
    assert.equal(urlAmazon('UK', { tipo: 'autor' }), 'https://www.amazon.co.uk/stores/author/B0DWTVSDXB');
    assert.equal(urlAmazon('CA', { tipo: 'autor' }), 'https://www.amazon.ca/stores/author/B0DWTVSDXB');
    assert.equal(urlAmazon('AU', { tipo: 'libro', asin: 'B0HK7WHK1G' }), 'https://www.amazon.com.au/dp/B0HK7WHK1G');
});

test('the first guess of the store: time zone first, then language, then the US', () => {
    assert.equal(adivinar('America/New_York', ['en-US']), 'US');
    assert.equal(adivinar('Europe/London', ['en-US']), 'UK');
    assert.equal(adivinar('America/Toronto', ['en-US']), 'CA');
    assert.equal(adivinar('Australia/Sydney', ['en-US']), 'AU');
    assert.equal(adivinar('America/New_York', ['en-CA', 'en']), 'CA');
    assert.equal(adivinar('Asia/Manila', ['en-GB']), 'UK');
    assert.equal(adivinar('Asia/Manila', ['es']), 'US');
    assert.equal(adivinar(undefined, []), 'US');
});
