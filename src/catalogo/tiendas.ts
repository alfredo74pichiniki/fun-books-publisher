// The four Amazon stores where readers of our books buy, and the addresses we link to in each one.
// Pure: no network and no browser, so it is tested on its own (scripts/cruces.test.ts).

export type Tienda = 'US' | 'UK' | 'CA' | 'AU';

export const TIENDAS: { id: Tienda; nombre: string; tld: string }[] = [
    { id: 'US', nombre: 'United States', tld: 'com' },
    { id: 'UK', nombre: 'United Kingdom', tld: 'co.uk' },
    { id: 'CA', nombre: 'Canada', tld: 'ca' },
    { id: 'AU', nombre: 'Australia', tld: 'com.au' },
];

// Our author page. Opened in Chrome on 1 Dec 2026 in the four stores: it loads, with its Follow button.
// The short address (/author/funbookspublisher) answers 404 in .co.uk and .ca: not used here.
const AUTOR = 'B0DWTVSDXB';

export type DestinoAmazon = { tipo: 'libro'; asin: string } | { tipo: 'autor' };

export function esTienda(v: unknown): v is Tienda {
    return TIENDAS.some((t) => t.id === v);
}

export function dominio(t: Tienda): string {
    return `amazon.${TIENDAS.find((x) => x.id === t)!.tld}`;
}

export function urlAmazon(t: Tienda, d: DestinoAmazon): string {
    return `https://www.${dominio(t)}/${d.tipo === 'autor' ? `stores/author/${AUTOR}` : `dp/${d.asin}`}`;
}

const CIUDADES_CANADA = new Set([
    'Toronto', 'Montreal', 'Vancouver', 'Edmonton', 'Winnipeg', 'Regina', 'Halifax', 'St_Johns', 'Moncton', 'Glace_Bay',
    'Goose_Bay', 'Thunder_Bay', 'Nipigon', 'Rainy_River', 'Atikokan', 'Iqaluit', 'Pangnirtung', 'Rankin_Inlet', 'Resolute',
    'Cambridge_Bay', 'Yellowknife', 'Inuvik', 'Whitehorse', 'Dawson', 'Dawson_Creek', 'Fort_Nelson', 'Creston',
    'Swift_Current', 'Blanc-Sablon',
]);

/**
 * A first guess, always editable: the time zone says where the reader is, and the region of the browser
 * language (en-GB, en-CA, fr-CA, en-AU) decides when the time zone does not. Otherwise, the US store.
 */
export function adivinar(zona: string | undefined, idiomas: readonly string[]): Tienda {
    const [area, ciudad] = (zona ?? '').split('/');
    if (zona === 'Europe/London' || zona === 'Europe/Belfast' || zona === 'GB') return 'UK';
    if (area === 'Australia') return 'AU';
    if (area === 'Canada' || (area === 'America' && CIUDADES_CANADA.has(ciudad))) return 'CA';
    const region = /^[a-z]{2,3}-([a-z]{2})$/i.exec(idiomas[0] ?? '')?.[1]?.toUpperCase();
    if (region === 'GB') return 'UK';
    if (region === 'CA') return 'CA';
    if (region === 'AU') return 'AU';
    return 'US';
}
