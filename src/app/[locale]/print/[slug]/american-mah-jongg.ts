// CRITICAL: funbookpublisher.com/print/american-mah-jongg is printed as a QR at the end of the paperback
// "American Mahjong for Beginners: Large Print, Learn and Play Solo" (Fun Books Publisher, 8.5 x 11 in, Dec 2026).
// THE SLUG IS PERMANENT. The book is not on sale yet (no ASIN): nothing here links to its Amazon page.
// The page only lives under /print (no /bonus address). Its words never promise a gift or a reward
// (src/catalogo/promesas.ts), never ask for a review, and never name the league that publishes the yearly card.
// The PDF is the file approved for this book (md5 95129a5fa40ddb423149c469d2c4f83a, 8 letter-size pages):
// if it changes, change its name, `pdf`, `pesoMB` and the md5 in scripts/print-american-mah-jongg.test.ts.

/** The title of the book. If the final title changes, change it here only (the PDF prints its own footer). */
const LIBRO = 'American Mahjong for Beginners';

export type Asiento = { paginas: string; titulo: string; texto: string; src: string; alt: string };

export const MAH_JONGG = {
    slug: 'american-mah-jongg',
    libro: LIBRO,
    pdf: '/downloads/american-mah-jongg-95129a5fa40ddb42.pdf',
    /** The name of the PDF when a reader saves it (also in next.config.ts, NOMBRE_AL_GUARDAR). */
    archivo: 'american-mahjong-game-night-pages.pdf',
    paginas: 8,
    pesoMB: '0.1',
    para: 'For readers of',
    encabezado: 'Game Night: your first game with real tiles, one step at a time.',
    texto:
        'Eight pages to print at home: four double-sided sheets, one for each seat at the table. They are made for beginners playing their first game with their own tiles and three friends. Each sheet says which tiles to take, what to pass in the Charleston and what to do at each of your numbered steps, until the game ends in a Mah Jongg. No sign-up and no email: press the button and the file is yours.',
    frente: {
        src: '/covers/american-mah-jongg/page-1.jpg',
        alt: 'Page 1 of the PDF: the East sheet. The three things to do before you start, pictures of the 14 tiles East takes from the table, the three passes of the Charleston and step 1.',
        w: 1200,
        h: 1553,
    },
    detras: {
        src: '/covers/american-mah-jongg/page-4.jpg',
        alt: 'Page 4 of the PDF: the steps of the South sheet, from step 4 to step 36, where South says Mah Jongg.',
        w: 1200,
        h: 1553,
    },
    pie: 'Pages 1 and 4, as they print.',
    partes: [
        {
            paginas: 'Pages 1 and 2',
            titulo: 'East',
            texto: 'The 14 tiles East starts with, the three Charleston passes, and the steps from the first discard to the end.',
            src: '/covers/american-mah-jongg/page-1-small.jpg',
            alt: 'Page 1: the East sheet, with the 14 tiles to take, the Charleston passes and step 1.',
        },
        {
            paginas: 'Pages 3 and 4',
            titulo: 'South',
            texto: 'The 13 tiles South starts with, the passes, two calls, a Joker exchange and the winning hand.',
            src: '/covers/american-mah-jongg/page-3-small.jpg',
            alt: 'Page 3: the South sheet, with the 13 tiles to take, the Charleston passes and step 2.',
        },
        {
            paginas: 'Pages 5 and 6',
            titulo: 'West',
            texto: 'The 13 tiles West starts with, the passes, and the steps up to the discard that ends the game.',
            src: '/covers/american-mah-jongg/page-5-small.jpg',
            alt: 'Page 5: the West sheet, with the 13 tiles to take, the Charleston passes and step 3.',
        },
        {
            paginas: 'Pages 7 and 8',
            titulo: 'North',
            texto: 'The 13 tiles North starts with, the passes, a call and the other side of the Joker exchange.',
            src: '/covers/american-mah-jongg/page-7-small.jpg',
            alt: 'Page 7: the North sheet, with the 13 tiles to take, the Charleston passes and step 6.',
        },
    ] satisfies Asiento[],
    consejos: [
        'Made for printing at home, on US Letter paper.',
        'Print at Actual size or 100%.',
        'Print double-sided, so each seat gets one sheet.',
        'Color shows the tiles best, but black and white works too.',
    ],
    pasos: [
        { titulo: 'Print', texto: 'Print the eight pages double-sided: four sheets, one for each seat.' },
        { titulo: 'Sit down', texto: 'Give each player the sheet for their seat: East, South, West and North, with South on East\'s right.' },
        { titulo: 'Set the table', texto: 'Lay all 152 tiles face up in the middle, sorted by kind, and keep the book open at the Practice Card.' },
        { titulo: 'Play', texto: 'Read your steps aloud in number order. The numbers match on all four sheets, so everyone knows whose turn it is.' },
    ],
    metaTitulo: 'Print at Home: American Mahjong Game Night Pages',
    metaDescripcion: `Four seat sheets for a guided first game with real tiles, for readers of ${LIBRO}, in one 8-page PDF to print at home.`,
} as const;
