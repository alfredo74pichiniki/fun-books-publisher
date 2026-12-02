// Books whose page shows its own words instead of the old generic ones of BonusLanding.tsx. Like the books in
// imprimir.ts, these words never promise a gift or a reward (src/catalogo/promesas.ts); they say what the pages are
// and how to print them. Every other book that uses the generic page keeps its words until it is decided one by one.

export type PaginaPropia = {
    para: string;
    encabezado: string;
    texto: string;
    consejos: string[];
    metaTitulo: string;
    metaDescripcion: string;
    /** The name of the PDF when a reader saves it (the same one next.config.ts sends). */
    archivo: string;
};

// Ocean: checked page by page against the approved PDF (ocean-fantasy-9b9e12c7f65bcf62.pdf, 19 pages, 2 dec 2026):
// p1 letter from Coral the Mermaid; p2 to p7 coloring (mermaid, pirate ship, treasure chest, deep-sea submarine,
// undersea castle, sea monster); p8 maze; p9 word search; p10 word search answers; p11 maze answer; p12 caller cards
// and p13 to p16 four boards of the match-up game; p17 two door hangers; p18 four bookmarks; p19 certificate.
const OCEAN = (titulo: string): PaginaPropia => ({
    para: 'For readers of',
    encabezado: 'Your ocean activity pages are ready to print.',
    texto: 'Nineteen pages in one PDF: six coloring pages (a mermaid, a pirate ship, a treasure chest, a deep-sea submarine, '
        + 'an undersea castle and a sea monster), a maze and a word search with their answers, a match-up game for the '
        + 'family, two door hangers, four bookmarks and an explorer certificate. No sign-up and no email: press the '
        + 'button and the file is yours.',
    consejos: [
        'Print at 100% scale on letter-size paper (8.5 x 11 in). On A4 paper, choose Fit to page.',
        'Print on one side of the paper. Cardstock works best for the door hangers and the bookmarks.',
        'The word search answers are on page 10 and the maze answer on page 11. To keep them for later, print pages 1 to 9 and 12 to 19 first.',
        'Ask a grown-up to help cut out the game cards, the door hangers and the bookmarks.',
    ],
    metaTitulo: `Print at Home: ${titulo}`,
    metaDescripcion: `Nineteen ocean activity pages to print at home, for readers of ${titulo}.`,
    archivo: 'ocean-fantasy-activity-pack.pdf',
});

const PROPIAS: Record<string, (titulo: string) => PaginaPropia> = { ocean: OCEAN };

/** The words of a book with its own page, by its id in books.ts. `titulo` is the name of the book. */
export function paginaPropia(id: string, titulo: string): PaginaPropia | undefined {
    return Object.hasOwn(PROPIAS, id) ? PROPIAS[id](titulo) : undefined;
}
