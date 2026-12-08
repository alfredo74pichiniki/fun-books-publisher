// CRITICAL: funbookpublisher.com/print/red-pen-report is printed as a QR on page 189 of the 190-page interior of
// "Vocabulary Builder and Grammar Workbook for Teens: Proofreading Games" (Fun Books Publisher, 8.5 x 11 in, Dec 2026).
// THE SLUG IS PERMANENT. The book is not on sale yet (no ASIN): nothing here links to its Amazon page.
// The page only lives under /print (no /bonus address). Its words never promise a gift or a reward
// (src/catalogo/promesas.ts), never ask for a review, and never name a test brand (no SAT or ACT).
// The PDF is the file approved for this book (md5 4c2a611fbf710907434dbda4d6224714, 13 letter-size pages):
// if it changes, change its name, `pdf`, `pesoMB` and the md5 in scripts/print-red-pen-report.test.ts.

export type Parte = { paginas: string; titulo: string; texto: string; src: string; alt: string };

export const RED_PEN = {
    slug: 'red-pen-report',
    libro: 'Vocabulary Builder and Grammar Workbook for Teens',
    pdf: '/downloads/red-pen-report-4c2a611fbf710907.pdf',
    /** The name of the PDF when a reader saves it (also in next.config.ts, NOMBRE_AL_GUARDAR). */
    archivo: 'the-red-pen-report.pdf',
    paginas: 13,
    pesoMB: '0.5',
    para: 'For readers of',
    encabezado: 'The Red Pen Report: see how far your editing has come.',
    texto:
        'Thirteen pages to print at home: a Pretest to take before Week 1, a Post-test to take after Week 36, an answer key that sends every miss to the exact page of your workbook, and a report that tracks all 36 rules and 36 weeks before and after. No sign-up and no email: press the button and the file is yours.',
    frente: {
        src: '/covers/red-pen-report/page-2.jpg',
        alt: 'Page 2 of the PDF: the first 12 grammar questions of the Pretest. Each question has three sentences, and only one of them has no error.',
        w: 1200,
        h: 1553,
    },
    detras: {
        src: '/covers/red-pen-report/page-12.jpg',
        alt: 'Page 12 of the PDF: the 36 grammar rules of the workbook, each with its page number and a box for the Pretest and the Post-test.',
        w: 1200,
        h: 1553,
    },
    pie: 'Pages 2 and 12, as they print.',
    partes: [
        {
            paginas: 'Page 1',
            titulo: 'How to use it',
            texto: 'Five steps, from the Pretest before Week 1 to the Post-test after Week 36.',
            src: '/covers/red-pen-report/page-1-small.jpg',
            alt: 'Page 1: the title, The Red Pen Report, and the five steps of How to use it.',
        },
        {
            paginas: 'Pages 2 to 4',
            titulo: 'Grammar',
            texto: '36 questions, one for each rule. The Post-test grammar, on pages 6 to 8, tests the same rules with new sentences.',
            src: '/covers/red-pen-report/page-2-small.jpg',
            alt: 'Page 2: Pretest, Part 1, Grammar, with questions 1 to 12. Each question has three sentences.',
        },
        {
            paginas: 'Page 5',
            titulo: 'Words',
            texto: '36 words to match with their meanings. The Post-test words, on page 9, are 36 different words from the same weeks.',
            src: '/covers/red-pen-report/page-5-small.jpg',
            alt: 'Page 5: Pretest, Part 2, Words, three boxes of twelve words to match with their meanings.',
        },
        {
            paginas: 'Pages 10 and 11',
            titulo: 'Answer keys',
            texto: 'Every answer points to its page: "Rule 14, page 60" or "Week 9, page 39".',
            src: '/covers/red-pen-report/page-10-small.jpg',
            alt: 'Page 10: the Pretest answer key, with the rule and the page of the workbook next to every answer. The answers are blurred here, so the Pretest stays a real test.',
        },
        {
            paginas: 'Pages 12 and 13',
            titulo: 'Before and after',
            texto: 'A box for every rule and every week, your two scores, and a list of pages to go back to.',
            src: '/covers/red-pen-report/page-12-small.jpg',
            alt: 'Page 12: the 36 rules with a Pretest box and a Post-test box for each one.',
        },
    ] satisfies Parte[],
    consejos: [
        'Print at Actual size or 100%.',
        'Black and white printing is fine.',
        'Print the Post-test pages later, or keep them out of sight until you finish Week 36.',
        'Do not look anything up during a test: the point is to see what you already know.',
    ],
    pasos: [
        { titulo: 'Before Week 1', texto: 'Take the Pretest. It takes about 30 minutes, and a low score is normal.' },
        { titulo: 'Check it', texto: 'Mark it with the answer key on page 10 and fill in the Pretest column of the report.' },
        { titulo: 'After Week 36', texto: 'Take the Post-test, mark it with the key on page 11 and fill in the Post-test column.' },
        { titulo: 'Go back', texto: 'Compare your two scores, then open the workbook at the page of every question you missed.' },
    ],
    metaTitulo: 'Print at Home: The Red Pen Report',
    metaDescripcion: 'A Pretest, a Post-test, answer keys and a before-and-after report for Vocabulary Builder and Grammar Workbook for Teens, in one 13-page PDF to print at home.',
} as const;
