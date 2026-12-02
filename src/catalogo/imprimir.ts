// CRITICAL: the addresses printed in the books as funbookpublisher.com/print/<name> (no language in front).
// They can never stop working, and a name can never change book. Each one shows the same page as /bonus/<name>,
// which also keeps working forever: books already on sale print it (Cozy Escapes prints /es/bonus/cozy-escapes).
// The books listed here never promise a gift or a reward on their page (src/catalogo/promesas.ts). The other gift
// pages keep their words until they are decided one by one.

export type Imprimir = {
    /** Id of the book in src/data/books.ts. */
    id: string;
    /** Drawings in the PDF of the book, counted page by page (1 dec 2026). */
    dibujos: number;
    /** Its drawings are on the odd pages of the PDF, from this one to this one. The pages between them are blank. */
    primera: number;
    ultima: number;
    /** The name of the PDF when a reader saves it. */
    archivo: string;
};

export const IMPRIMIR: Record<string, Imprimir> = {
    'cozy-escapes': { id: 'cozy-escapes', dibujos: 50, primera: 3, ultima: 101, archivo: 'cozy-escapes.pdf' },
    'monochrome-vol-3': { id: 'negative-space-animals', dibujos: 50, primera: 5, ultima: 103, archivo: 'animal-collection.pdf' },
    botanicals: { id: 'botanicals', dibujos: 50, primera: 3, ultima: 101, archivo: 'botanicals.pdf' },
    'cottagecore-homestead': { id: 'cottagecore-homestead', dibujos: 50, primera: 3, ultima: 101, archivo: 'cottagecore-homestead.pdf' },
    'witchy-celestial': { id: 'witchy-celestial', dibujos: 50, primera: 3, ultima: 101, archivo: 'witchy-celestial.pdf' },
    'spooky-kawaii': { id: 'spooky-kawaii', dibujos: 50, primera: 3, ultima: 101, archivo: 'spooky-kawaii.pdf' },
    'monochrome-vol-4': { id: 'black-white-art-therapy', dibujos: 50, primera: 3, ultima: 101, archivo: 'black-and-white-art-therapy.pdf' },
    'monochrome-mandala': { id: 'monochrome-mandala', dibujos: 50, primera: 3, ultima: 101, archivo: 'monochrome-mandala.pdf' },
};

/** The entry of a printed name. Only the names above exist under /print/. */
export function porNombre(nombre: string): Imprimir | undefined {
    return Object.hasOwn(IMPRIMIR, nombre) ? IMPRIMIR[nombre] : undefined;
}

/** The entry of a book, by its id in books.ts. */
export function imprimirDe(id: string): Imprimir | undefined {
    return Object.values(IMPRIMIR).find((x) => x.id === id);
}

/** The words of these pages. `titulo` is the name of the book. */
export function textosImprimir(x: Imprimir, titulo: string) {
    return {
        para: 'For readers of',
        encabezado: 'Your drawings are ready to print.',
        texto: `All ${x.dibujos} drawings from your book in one PDF. No sign-up and no email: press the button and the file is yours.`,
        paginas: `To print all ${x.dibujos} drawings, choose odd pages only, ${x.primera} to ${x.ultima}.`,
        metaTitulo: `Print at Home: ${titulo}`,
        metaDescripcion: `All ${x.dibujos} drawings from ${titulo} in one PDF to print at home.`,
    };
}
