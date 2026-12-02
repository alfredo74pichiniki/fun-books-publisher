import type { Catalogo, Libro } from './tipos';

// Which book each gift page recommends, book by book and written by hand. Nothing here is chosen by family.
// - siguiente: the next book for that reader.
// - muestra: a free sample (PDF) of another book. It is a sample, never a gift and never in exchange for anything.
// - 'ninguno' is a decision too: it is written down with its reason, so a gap is never filled on its own.
// - activo: only an active entry changes its gift page. Every other gift page keeps its own design.
// The key is the id of the book in src/data/books.ts (its gift page is /bonus/<id>).
// The words and images of each page live next to it: src/app/[locale]/bonus/[slug]/regalo-contenido.ts.
// scripts/cruces.test.ts fails if an entry, its words and the gift pages do not agree (cruces-comprobar.ts).

export type Destino =
    | { tipo: 'libro'; asin: string; motivo: string }
    | { tipo: 'ninguno'; motivo: string };

export type Muestra =
    | { tipo: 'libro'; asin: string; pdf: string; motivo: string }
    | { tipo: 'ninguno'; motivo: string };

export type Cruce = {
    /** The book this gift page belongs to. */
    asin: string;
    activo: boolean;
    siguiente: Destino;
    muestra: Muestra;
};

export const CRUCES: Record<string, Cruce> = {
    'cozy-escapes': {
        asin: 'B0FSZ9V9MS',
        activo: true,
        siguiente: {
            tipo: 'libro',
            asin: 'B0GWY67XKF',
            motivo: 'Same series (Ink Bliss), same one pen and X marks, and the closest theme: cozy scenes, now in the country.',
        },
        muestra: {
            tipo: 'libro',
            asin: 'B0HK7WHK1G',
            pdf: '/downloads/cozy-escapes-mysteries-sample-d5ce6f87b062ecb0.pdf',
            motivo: 'Same theme and one black pen, in a different kind of book: hidden pictures in a grid of numbers.',
        },
    },
};

/** The entry of a gift page, only if it is active. */
export function cruceDe(id: string): Cruce | undefined {
    const c = Object.hasOwn(CRUCES, id) ? CRUCES[id] : undefined;
    return c?.activo ? c : undefined;
}

/** The book of an entry, matched by its exact ASIN. If it is not on sale in the catalog, nothing: never another book. */
export function libroDe(c: Pick<Catalogo, 'libros'>, d: Destino | Muestra): Libro | undefined {
    return d.tipo === 'libro' ? c.libros.find((l) => l.asin === d.asin) : undefined;
}
