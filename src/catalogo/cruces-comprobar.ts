import type { Cruce } from './cruces';

// What can go wrong between the entries (cruces.ts), their words and images, and the gift pages of the site.
// Without this, a mistake is silent: the page just keeps its old design, or a section disappears.
// Pure: scripts/cruces.test.ts runs it on the real data, and on broken data to prove that it complains.

export type Sitio = {
    /** Words and images, by book id (CONTENIDO in regalo-contenido.ts). */
    contenidos: Record<string, { siguiente?: unknown; muestra?: unknown }>;
    /** Ids of the books that use the generic gift page: an active book with a gift PDF in src/data/books.ts. */
    regalos: ReadonlySet<string>;
    /** Addresses of the gifts with a page of their own: page.tsx answers them first and never looks at the entries. */
    propias: ReadonlySet<string>;
    /** Catalog: the gift address of each book, by ASIN. */
    regaloDe: ReadonlyMap<string, string | undefined>;
};

export function fallosCruces(cruces: Record<string, Cruce>, s: Sitio): string[] {
    const fallos: string[] = [];
    for (const [id, c] of Object.entries(cruces)) {
        const k = Object.hasOwn(s.contenidos, id) ? s.contenidos[id] : undefined;
        if (s.propias.has(id)) fallos.push(`${id}: this gift has a page of its own, so its entry is never used`);
        else if (!s.regalos.has(id)) fallos.push(`${id}: not the id of a book with a generic gift page`);
        if (s.regaloDe.get(c.asin) !== id) fallos.push(`${id}: in the catalog, ${c.asin} is not the book of this gift`);
        if (c.activo && !k) fallos.push(`${id}: active, but it has no words or images`);
        for (const parte of ['siguiente', 'muestra'] as const) {
            const d = c[parte];
            if (!d.motivo.trim()) fallos.push(`${id}: ${parte} has no reason`);
            if (d.tipo === 'libro') {
                if (d.asin === c.asin) fallos.push(`${id}: ${parte} points to its own book`);
                if (!s.regaloDe.has(d.asin)) fallos.push(`${id}: ${parte} ${d.asin} is not in the catalog`);
                if (c.activo && k && !k[parte]) fallos.push(`${id}: ${parte} is a book, but its words are missing`);
            } else if (k?.[parte]) {
                fallos.push(`${id}: ${parte} is "ninguno", but it has words`);
            }
        }
        if (c.siguiente.tipo === 'libro' && c.muestra.tipo === 'libro' && c.siguiente.asin === c.muestra.asin) {
            fallos.push(`${id}: the next book and the sample are the same book`);
        }
    }
    for (const id of Object.keys(s.contenidos)) {
        if (!Object.hasOwn(cruces, id)) fallos.push(`${id}: it has words, but no entry`);
    }
    return fallos;
}
