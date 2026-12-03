// CRITICAL: funbookpublisher.com/print/movie-journal-for-couples is printed as a QR on page 127 of the 129-page interior
// of "Movie Journal for Couples: Rate 140 Films, Compare Your Tastes" (Fun Books Publisher, 7 x 10 in, Dec 2026).
// THE SLUG IS PERMANENT. The book is not on sale yet (no ASIN): nothing here links to its Amazon page.
// The page only lives under /print (no /bonus address). Its words never promise a gift or a reward
// (src/catalogo/promesas.ts), never ask for a review, and name no film, studio, platform or award.
// The PDF is the file approved for this book (md5 8e09d2b1b4ae1519824a5785066e7a9f, 5 letter-size pages):
// if it changes, change its name, `pdf`, `pesoMB` and the md5 in scripts/print-peliculas.test.ts.

export type Hoja = { pagina: number; titulo: string; texto: string; src: string; alt: string };

export const MOVIE_JOURNAL = {
    slug: 'movie-journal-for-couples',
    libro: 'Movie Journal for Couples',
    pdf: '/downloads/movie-journal-for-couples-8e09d2b1b4ae1519.pdf',
    /** The name of the PDF when a reader saves it (also in next.config.ts, NOMBRE_AL_GUARDAR). */
    archivo: 'movie-journal-for-couples-stamps-and-tabs.pdf',
    paginas: 5,
    pesoMB: '0.3',
    para: 'For readers of',
    encabezado: 'Stamps and tabs for your Film Passport.',
    texto:
        'Five pages to print at home: round stamps sized to fit the Film Passport in your journal, plus small tabs to mark your favorite Feature pages. No sign-up and no email: press the button and the file is yours.',
    frente: {
        src: '/covers/movie-journal-for-couples/page-2.jpg',
        alt: 'Page 2 of the PDF: 24 round stamps in color, one for each decade from the 1920s to this year and one for each genre, from drama to musical, each with a line to write the Feature number.',
        w: 1200,
        h: 1553,
    },
    detras: {
        src: '/covers/movie-journal-for-couples/page-4.jpg',
        alt: 'Page 4 of the PDF: fold-over page tabs in color, with labels such as Our favorite, Watch again, We agreed and We split.',
        w: 1200,
        h: 1553,
    },
    pie: 'Pages 2 and 4, as they print.',
    hojas: [
        {
            pagina: 1,
            titulo: 'Start here',
            texto: 'What is on each page, how to print, and a ruler and a test circle to check the scale.',
            src: '/covers/movie-journal-for-couples/page-1-small.jpg',
            alt: 'Page 1: the contents, how to print, a 1-inch ruler and a test circle.',
        },
        {
            pagina: 2,
            titulo: 'Decades and genres',
            texto: '24 round stamps for page 11 of your journal.',
            src: '/covers/movie-journal-for-couples/page-2-small.jpg',
            alt: 'Page 2: 24 round stamps for decades and genres.',
        },
        {
            pagina: 3,
            titulo: 'More genres and milestones',
            texto: '8 round stamps and 12 milestone stickers for page 12.',
            src: '/covers/movie-journal-for-couples/page-3-small.jpg',
            alt: 'Page 3: 8 round genre stamps and 12 milestone stickers.',
        },
        {
            pagina: 4,
            titulo: 'Page tabs',
            texto: '24 fold-over tabs to mark your favorite Feature pages.',
            src: '/covers/movie-journal-for-couples/page-4-small.jpg',
            alt: 'Page 4: 24 fold-over page tabs in eight colors.',
        },
        {
            pagina: 5,
            titulo: 'Make your own',
            texto: '12 blank stamps and 9 blank tabs for categories you invent.',
            src: '/covers/movie-journal-for-couples/page-5-small.jpg',
            alt: 'Page 5: 12 blank round stamps and 9 blank tabs.',
        },
    ] satisfies Hoja[],
    consejos: [
        'Print at Actual size or 100%. Do not use Fit to page.',
        'On page 1, the ruler must measure exactly 1 inch, and the test circle must match a circle in your Film Passport.',
        'Use full-sheet sticker paper, or plain paper and a glue stick.',
        'Color printing gives the best result.',
    ],
    pasos: [
        { titulo: 'Cut', texto: 'Cut along the thin dark line around each piece.' },
        { titulo: 'Write', texto: 'When a movie fits a stamp, write its Feature number on the stamp.' },
        { titulo: 'Stick', texto: 'Stick the stamp over the matching circle or box in your Film Passport, on pages 11 and 12.' },
        { titulo: 'Fold', texto: 'Fold a tab over the edge of any Feature page you want to find again.' },
    ],
    metaTitulo: 'Print at Home: Movie Journal for Couples',
    metaDescripcion: 'Round stamps for the Film Passport and page tabs for Movie Journal for Couples, in one 5-page PDF to print at home.',
} as const;
