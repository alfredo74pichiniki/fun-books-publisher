// Words and images of the gift pages that have an active entry in src/catalogo/cruces.ts. Everything that belongs to
// one book is here, never inside the component. scripts/cruces.test.ts checks it against the files and the catalog.
// The words never promise anything to the buyer (KDP: "promises of gifts or rewards are never allowed"): the banned
// words are in src/catalogo/promesas.ts and two tests look for them, here and in the finished page.
// Every figure and claim comes from the book's own pages or from the catalog:
// - Cozy Escapes: 50 drawings, on the odd pages 3 to 101 of the PDF (the even pages 4 to 100 are blank). "All 50
//   drawings from your book" needs the corrected PDF (page 73): the words and that PDF are published together.
//   If that PDF changes its pages or its size, the printing advice and pesoMB change with it (there are tests).
// - Cottagecore Homestead: 50 drawings with X marks, counted in its interior; "country living: hearths, kitchens and
//   gardens" is the catalog's own line; the cat asleep by the fire is on the cover.
// - The sample: scripts/muestra_cbn.py builds the PDF and the images from the published interior. The pen advice is
//   on page 2 of that book ("a fine-tipped black pen, like a fineliner, gel pen, or ballpoint").
// Images are vectors or reduced from larger sources, never enlarged. They live in /downloads, which is sent as noindex.

export type Imagen = { src: string; w: number; h: number; alt: string };

export type Pareja = {
    /** The page as it is printed, and the same page finished. Both files have the same size. */
    antes: string;
    despues: string;
    w: number;
    h: number;
    alt: string;
};

/** One mark of a color by number book. Its number is its place in the list. */
export type Marca = { trazo: 'punto' | 'sube' | 'baja' | 'cruz' | 'asterisco' | 'lleno'; nombre: string };

export type ContenidoRegalo = {
    nombre: string; // how the cover names the book
    titulo: string;
    texto: string;
    pesoMB: number; // size of the PDF of the book
    /** A single still image, the first thing a phone has to load: <base>-<width>.avif, and <base>-1080.webp. */
    lamina: { base: string; anchos: number[]; w: number; h: number; alt: string };
    pie: string;
    consejos: string[]; // before you print
    siguiente?: { frase: string; reconocer: string; pareja: Pareja };
    muestra?: {
        titulo: string;
        texto: string;
        marcas?: { titulo: string; lista: Marca[] };
        dentro: string[];
        aviso: string; // what the reader has to know before printing
        paginas: number;
        pesoMB: number;
        archivo: string; // the name of the PDF when a reader saves it
        pareja: Pareja;
        deslizar: string; // label of the slider
        hojas: (Imagen & { pie: string })[];
        libro: string; // one fact about the whole book
    };
};

const P = '/downloads/pages';

export const CONTENIDO: Record<string, ContenidoRegalo> = {
    'cozy-escapes': {
        nombre: 'Black & White Cozy Escapes',
        titulo: 'Your drawings are ready to print.',
        texto: 'All 50 drawings from your book in one PDF. No sign-up and no email: press the button and the file is yours.',
        pesoMB: 67,
        lamina: {
            base: `${P}/cozy-stove-half`,
            anchos: [560, 828, 1080, 1400],
            w: 1400,
            h: 1801,
            alt: 'A drawing from the book: a dog asleep on a rug in front of a wood stove. One side is the outline with its X marks, the other side is filled in with black.',
        },
        pie: 'One of the 50 drawings, before and after one black pen.',
        consejos: [
            'To print all 50 drawings, choose odd pages only, 3 to 101.',
            'Print at 100%. Letter and A4 both work.',
            'Use one side of the paper, so ink never reaches another drawing.',
            'Thicker paper (cardstock) works best with markers.',
        ],
        siguiente: {
            frase: '50 drawings of country living: hearths, kitchens and gardens. One black pen again, with X marks to guide you.',
            reconocer: 'Look for the cat asleep by the fire.',
            pareja: {
                antes: `${P}/cottagecore-porch-outline.webp`,
                despues: `${P}/cottagecore-porch-inked.webp`,
                w: 1400,
                h: 1812,
                alt: 'A drawing from Cottagecore Homestead: a porch swing hung with climbing roses. One side is the outline, the other side is filled in with black.',
            },
        },
        muestra: {
            titulo: 'A cozy escape is hiding in these numbers.',
            texto: 'Every number is a mark you make with one black pen. Fill in the numbered squares and a picture appears.',
            marcas: {
                titulo: 'The six marks',
                lista: [
                    { trazo: 'punto', nombre: 'Dot' },
                    { trazo: 'sube', nombre: 'Rising line' },
                    { trazo: 'baja', nombre: 'Falling line' },
                    { trazo: 'cruz', nombre: 'Cross' },
                    { trazo: 'asterisco', nombre: 'Asterisk' },
                    { trazo: 'lleno', nombre: 'Solid square' },
                ],
            },
            dentro: [
                'Two puzzles, the steps, the six marks and both finished pictures.',
                'Puzzle 8 is yours to discover. Its picture is only on the last page.',
                'Use a fine-tipped black pen, like a fineliner, gel pen, or ballpoint.',
                'Print it at 100%, on Letter or A4.',
            ],
            aviso: 'The numbers are small, the same size as in the book. Use good light and a fine-tipped pen.',
            paginas: 5,
            pesoMB: 3,
            archivo: 'cozy-escapes-mysteries-sample.pdf',
            pareja: {
                antes: `${P}/mysteries-22-numbers.webp`,
                despues: `${P}/mysteries-22-finished.webp`,
                w: 1503,
                h: 1944,
                alt: 'Puzzle 22 from the sample: a grid of numbers that becomes a hot air balloon over hills and trees as it is filled in.',
            },
            deslizar: 'Slide to fill in Puzzle 22',
            hojas: [
                { src: `${P}/sample-how-it-works.webp`, w: 1200, h: 1553, alt: 'Page 1 of the sample, with the three steps: follow the numbers, draw the mark, reveal the picture.', pie: 'How it works' },
                { src: `${P}/mysteries-8-close-up.svg`, w: 270, h: 350, alt: 'A few squares of Puzzle 8, enlarged, with numbers from 1 to 6 and a black dot at each corner.', pie: 'Part of Puzzle 8, enlarged' },
            ],
            libro: 'The book has 100 puzzles.',
        },
    },
};
